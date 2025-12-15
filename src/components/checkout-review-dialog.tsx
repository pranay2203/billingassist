'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { CartItem } from '@/types';
import { Wallet } from 'lucide-react';

type CheckoutReviewDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  cart: CartItem[];
  totalAmount: number;
  isLoading: boolean;
};

export default function CheckoutReviewDialog({ isOpen, onClose, onConfirm, cart, totalAmount, isLoading }: CheckoutReviewDialogProps) {
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  const handleClose = () => {
    setPaymentConfirmed(false); // Reset on close
    onClose();
  };

  const handlePaymentConfirmed = () => {
    setPaymentConfirmed(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Review & Payment</DialogTitle>
          <DialogDescription>
            Confirm the items and process the payment.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <h3 className="mb-2 font-semibold">Order Summary</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.map((item) => (
                <TableRow key={item.product.id}>
                  <TableCell>{item.product.name}</TableCell>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-right">₹{(item.product.price * item.quantity).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 flex justify-between border-t pt-2 font-bold text-lg">
            <span>Grand Total:</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-4">
            <h3 className="font-semibold">Payment Method</h3>
            <div className="flex items-center gap-4 rounded-lg border p-4 bg-muted">
                <Wallet className="h-6 w-6" />
                <div className="flex-1">
                    <p className="font-semibold">Cash</p>
                    <p className="text-sm text-muted-foreground">Payment to be collected manually.</p>
                </div>
            </div>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          {!paymentConfirmed ? (
            <Button onClick={handlePaymentConfirmed} disabled={isLoading}>
                Payment Received (Done)
            </Button>
          ) : (
            <Button onClick={onConfirm} disabled={isLoading}>
                {isLoading ? 'Generating...' : 'Generate and Download Bill'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
