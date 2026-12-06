
'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Printer, Percent, Construction, User, Phone, Briefcase } from 'lucide-react';
import { QuoteItem } from '@/types';
import { Separator } from '@/components/ui/separator';

interface QuoteDialogProps {
  items: QuoteItem[];
  baseLabor?: number;
  projectType: string;
}

export default function QuoteDialog({ items, baseLabor = 0, projectType }: QuoteDialogProps) {
  const [margin, setMargin] = useState<number>(20);
  const [dealerName, setDealerName] = useState('');
  const [dealerContact, setDealerContact] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [labor, setLabor] = useState<number>(baseLabor);
  const [showPrintView, setShowPrintView] = useState(false);

  const calculateTotal = () => {
    const materialsTotal = items.reduce((sum, item) => sum + item.cost, 0);
    const withMargin = materialsTotal * (1 + margin / 100);
    return withMargin + labor;
  };

  const handlePrint = () => {
    window.print();
  };

  const QuoteContent = () => (
    <div className="bg-white p-8 text-black print:p-0 space-y-6 max-w-4xl mx-auto font-sans border shadow-sm print:border-none print:shadow-none">
      <div className="flex justify-between items-start border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold uppercase tracking-tight text-primary print:text-black">Project Quotation</h1>
          <p className="text-sm text-muted-foreground mt-1">Date: {new Date().toLocaleDateString()}</p>
          <div className="mt-4">
             <h2 className="text-xs font-bold uppercase text-muted-foreground">Project Details</h2>
             <p className="font-semibold">{projectName || projectType}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold">{dealerName || 'Service Provider'}</h2>
          <p className="text-sm">{dealerContact}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <h3 className="text-xs font-bold uppercase text-muted-foreground mb-1">Prepared For</h3>
          <p className="font-semibold text-lg">{customerName || 'Valued Customer'}</p>
        </div>
      </div>

      <div className="mt-8">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b bg-muted/50 print:bg-gray-100">
              <th className="py-3 px-4 text-xs font-bold uppercase">Description</th>
              <th className="py-3 px-4 text-xs font-bold uppercase text-center">Qty</th>
              <th className="py-3 px-4 text-xs font-bold uppercase text-right">Rate (Est)</th>
              <th className="py-3 px-4 text-xs font-bold uppercase text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => {
              const itemTotal = item.cost * (1 + margin / 100);
              const rate = itemTotal / (item.quantity || 1);
              return (
                <tr key={item.id}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-sm">{item.name}</p>
                  </td>
                  <td className="py-3 px-4 text-center text-sm">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-3 px-4 text-right text-sm">
                    {rate.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-sm">
                    {itemTotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                </tr>
              );
            })}
            {labor > 0 && (
               <tr className="bg-muted/30">
                  <td colSpan={3} className="py-3 px-4 font-bold text-sm uppercase">Labor & Installation</td>
                  <td className="py-3 px-4 text-right font-bold text-sm">
                    {labor.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end pt-6">
        <div className="w-full max-w-xs space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>LKR {calculateTotal().toLocaleString()}</span>
          </div>
          <Separator />
          <div className="flex justify-between items-baseline">
            <span className="text-lg font-bold">Total Amount</span>
            <span className="text-2xl font-black text-primary print:text-black">
              LKR {calculateTotal().toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-12 border-t text-[10px] text-muted-foreground italic">
        <p>* This is an estimation based on provided measurements. Actual costs may vary depending on site conditions.</p>
        <p>* Valid for 14 days from the date of issuance.</p>
      </div>
    </div>
  );

  return (
    <Dialog open={showPrintView} onOpenChange={setShowPrintView}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2 shadow-sm border-primary/30 hover:bg-primary/5">
          <FileText className="w-4 h-4" />
          Generate Dealer Quote
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <div className="print:hidden">
            <DialogHeader className="p-6 border-b bg-muted/20">
            <DialogTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary" />
                Quote Configuration
            </DialogTitle>
            </DialogHeader>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <div className="space-y-2">
                <Label className="flex items-center gap-2"><User className="w-3 h-3" /> Dealer / Business Name</Label>
                <Input placeholder="Your Business Name" value={dealerName} onChange={(e) => setDealerName(e.target.value)} />
                </div>
                <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="w-3 h-3" /> Contact Details</Label>
                <Input placeholder="Phone / Address" value={dealerContact} onChange={(e) => setDealerContact(e.target.value)} />
                </div>
                <div className="space-y-2">
                <Label className="flex items-center gap-2"><Construction className="w-3 h-3" /> Project Name</Label>
                <Input placeholder="e.g., Living Room Ceiling" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                <Label className="flex items-center gap-2"><User className="w-3 h-3" /> Customer Name</Label>
                <Input placeholder="Client Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                </div>
                <div className="space-y-2">
                <Label className="flex items-center gap-2"><Percent className="w-3 h-3" /> Dealer Margin (%)</Label>
                <Input type="number" value={margin} onChange={(e) => setMargin(+e.target.value)} />
                <p className="text-[10px] text-muted-foreground italic">This markup is added to material costs for your profit.</p>
                </div>
                <div className="space-y-2">
                <Label className="flex items-center gap-2">Installation / Labor Cost</Label>
                <Input type="number" value={labor} onChange={(e) => setLabor(+e.target.value)} />
                </div>
            </div>
            </div>
        </div>

        <div className="p-6 bg-muted/10 print:bg-white print:p-0">
          <QuoteContent />
        </div>

        <DialogFooter className="p-4 border-t bg-background sticky bottom-0 z-10 print:hidden">
          <Button variant="ghost" onClick={() => setShowPrintView(false)}>Cancel</Button>
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
