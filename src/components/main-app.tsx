'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import type { Product, CartItem, Bill } from '@/types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import Header from './header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, MinusCircle, Trash2 } from 'lucide-react';
import CheckoutReviewDialog from './checkout-review-dialog';

const products: Omit<Product, 'id'>[] = [
  { name: "Milk", price: 40, category: "Grocery", stock: 50 },
  { name: "Bread", price: 30, category: "Grocery", stock: 40 },
  { name: "Rice", price: 60, category: "Grocery", stock: 100 },
  { name: "Oil", price: 120, category: "Grocery", stock: 30 },
  { name: "Soap", price: 25, category: "Personal", stock: 80 },
  { name: "Shampoo", price: 150, category: "Personal", stock: 25 },
];

export default function MainApp() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerType, setCustomerType] = useState<'Regular' | 'Premium'>('Regular');
  const [isFestival, setIsFestival] = useState(false);

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const [isReviewOpen, setIsReviewOpen] = useState(false);

  useEffect(() => {
      const initialQuantities = products.reduce((acc, p) => ({ ...acc, [p.name]: 1 }), {});
      setQuantities(initialQuantities);
  }, []);

  const handleAddToCart = (product: Omit<Product, 'id'>, index: number) => {
    const productId = product.name;
    const qty = quantities[productId] || 1;
    if (qty <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Quantity', description: 'Quantity must be greater than 0.' });
      return;
    }
    
    if (qty > product.stock) {
      toast({ variant: 'destructive', title: 'Out of Stock', description: 'Not enough items in stock.' });
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.name === product.name);
      if (existingItem) {
        const newQuantity = existingItem.quantity + qty;
        if (newQuantity > product.stock) {
          toast({ variant: 'destructive', title: 'Out of Stock', description: `Cannot add more. Max ${product.stock} in stock.` });
          return prevCart;
        }
        return prevCart.map(item =>
          item.product.name === product.name ? { ...item, quantity: newQuantity } : item
        );
      }
      return [...prevCart, { product: { ...product, id: productId }, quantity: qty }];
    });

    toast({ title: 'Added to Cart', description: `${qty} x ${product.name} added.` });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const handleQuantityChange = (productId: string, change: number) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQuantity = item.quantity + change;
        if (newQuantity <= 0) {
          return null;
        };
        const stock = products.find(p => p.name === productId)?.stock || 0;
        if (newQuantity > stock) {
          toast({ variant: 'destructive', title: 'Out of Stock', description: `Max ${stock} items available.` });
          return item;
        }
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const { subtotal, discountAmount, festivalDiscountAmount, grandTotal } = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
    const discountStrategy = customerType === 'Premium' ? 0.10 : 0;
    const discountAmount = subtotal * discountStrategy;
    let priceAfterCustomerDiscount = subtotal - discountAmount;
  
    let festivalDiscountAmount = 0;
    if (isFestival && subtotal > 0) {
      festivalDiscountAmount = priceAfterCustomerDiscount * 0.05;
    }
    
    const finalTotal = priceAfterCustomerDiscount - festivalDiscountAmount;
  
    return { subtotal, discountAmount, festivalDiscountAmount, grandTotal: finalTotal };
  }, [cart, customerType, isFestival]);

  const handleFinalizeBill = async () => {
    if (cart.length === 0 || !user || !firestore) return;
    setIsCheckingOut(true);

    const billId = doc(collection(firestore, 'dummy')).id;

    const newBillData: Bill = {
      id: billId,
      customerName: user.email || 'Unknown',
      customerId: user.uid,
      customerType,
      items: cart.map(item => ({ id: item.product.id, name: item.product.name, price: item.product.price, quantity: item.quantity, subtotal: item.product.price * item.quantity })),
      subtotal,
      discountAmount,
      festivalDiscountAmount,
      total: grandTotal,
      createdAt: serverTimestamp() as any, // Temporary cast
      paymentMethod: 'Cash',
    };

    try {
      const userBillRef = doc(firestore, 'users', user.uid, 'bills', billId);
      setDocumentNonBlocking(userBillRef, newBillData, { merge: true });

      downloadPdf(newBillData);

      toast({
        title: 'Thank you for shopping!',
        duration: 2000,
      });

      setCart([]);
      setIsReviewOpen(false);

    } catch (e: any) {
      console.error('Checkout failed: ', e);
      toast({ variant: 'destructive', title: 'Checkout Failed', description: e.message || 'Could not process the bill.' });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const downloadPdf = (bill: Bill) => {
    const doc = new jsPDF();
    
    doc.setFont('helvetica', 'bold');
    doc.text('Bill Receipt', 20, 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(`Customer: ${bill.customerName}`, 20, 30);
    doc.text(`Bill ID: ${bill.id}`, 20, 36);
    doc.text(`Date: ${new Date().toLocaleString()}`, 20, 42);
    doc.text(`Payment Method: ${bill.paymentMethod}`, 20, 48);

    const tableColumn = ["Item", "Qty", "Price", "Subtotal"];
    const tableRows: (string|number)[][] = [];

    bill.items.forEach(item => {
      const itemData = [
        item.name,
        item.quantity,
        `₹${item.price.toFixed(2)}`,
        `₹${(item.price * item.quantity).toFixed(2)}`
      ];
      tableRows.push(itemData);
    });

    autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 56,
    });

    let finalY = (doc as any).lastAutoTable.finalY || 100;
    
    doc.setFontSize(10);
    doc.text(`Subtotal: ₹${bill.subtotal.toFixed(2)}`, 140, finalY + 10);
    if (bill.discountAmount > 0) {
        doc.text(`${bill.customerType} Discount: -₹${bill.discountAmount.toFixed(2)}`, 140, finalY + 15);
    }
    if (bill.festivalDiscountAmount > 0) {
        doc.text(`Festival Offer: -₹${bill.festivalDiscountAmount.toFixed(2)}`, 140, finalY + 20);
    }
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total: ₹${bill.total.toFixed(2)}`, 140, finalY + 27);

    doc.save(`bill-${bill.id}.pdf`);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto grid w-full max-w-7xl gap-6 md:grid-cols-2 lg:grid-cols-[1fr_420px]">

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Products</CardTitle>
                <CardDescription>Select products to add to your cart.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((p, index) => (
                    <Card key={p.name} className="flex flex-col overflow-hidden">
                      <div className="p-4 flex flex-col flex-grow">
                        <h3 className="font-semibold text-lg">{p.name}</h3>
                        <p className="font-bold text-xl my-2">₹{p.price.toFixed(2)}</p>

                        <div className="flex items-center gap-2 mt-auto">
                          <Input
                            type="number"
                            min="1"
                            max={p.stock}
                            className="w-20 h-9 text-center"
                            value={quantities[p.name] || 1}
                            onChange={(e) => setQuantities({ ...quantities, [p.name]: parseInt(e.target.value) })}
                            disabled={p.stock === 0}
                          />
                          <Button size="sm" onClick={() => handleAddToCart(p, index)} disabled={p.stock === 0} className="flex-grow">Add</Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline">Billing &amp; Cart</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex-grow space-y-2 min-h-[150px]">
                  <h3 className="font-semibold">Your Cart</h3>
                  {cart.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Your cart is empty.</p>
                  ) : (
                    <div className="space-y-3">
                      {cart.map(item => (
                        <div key={item.product.id} className="flex justify-between items-center text-sm">
                          <div>
                            <p className="font-medium">{item.product.name} <span className="text-muted-foreground">x {item.quantity}</span></p>
                            <p className="font-semibold">₹{(item.product.price * item.quantity).toFixed(2)}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleQuantityChange(item.product.id, -1)}><MinusCircle className="h-4 w-4" /></Button>
                            <span className="w-6 text-center">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleQuantityChange(item.product.id, 1)}><PlusCircle className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemoveFromCart(item.product.id)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <hr />
                <div className="space-y-4">
                  <div>
                    <Label className="font-semibold">Customer Type</Label>
                    <RadioGroup value={customerType} onValueChange={(v: any) => setCustomerType(v)} className="flex gap-4 mt-2">
                      <div className="flex items-center space-x-2"><RadioGroupItem value="Regular" id="r1" /><Label htmlFor="r1">Regular</Label></div>
                      <div className="flex items-center space-x-2"><RadioGroupItem value="Premium" id="r2" /><Label htmlFor="r2">Premium (10% off)</Label></div>
                    </RadioGroup>
                  </div>
                  <div>
                    <Label className="font-semibold">Offers</Label>
                    <div className="flex items-center space-x-2 mt-2"><Checkbox id="festival" checked={isFestival} onCheckedChange={(c: any) => setIsFestival(c)} /><Label htmlFor="festival">Festival Offer (extra 5% off)</Label></div>
                  </div>
                </div>

                <hr />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal:</span><span className="font-medium">₹{subtotal.toFixed(2)}</span></div>
                  {discountAmount > 0 && <div className="flex justify-between text-green-600"><span>{customerType} Discount:</span><span className="font-medium">- ₹{discountAmount.toFixed(2)}</span></div>}
                  {festivalDiscountAmount > 0 && <div className="flex justify-between text-green-600"><span>Festival Offer:</span><span className="font-medium">- ₹{festivalDiscountAmount.toFixed(2)}</span></div>}
                  <div className="flex justify-between border-t pt-2 font-bold text-lg"><span>Grand Total:</span><span>₹{grandTotal.toFixed(2)}</span></div>
                </div>

                <Button onClick={() => setIsReviewOpen(true)} disabled={cart.length === 0 || isCheckingOut} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  {isCheckingOut ? 'Processing...' : 'Checkout'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <CheckoutReviewDialog
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onConfirm={handleFinalizeBill}
        cart={cart}
        totalAmount={grandTotal}
        isLoading={isCheckingOut}
      />
    </div>
  );
}
