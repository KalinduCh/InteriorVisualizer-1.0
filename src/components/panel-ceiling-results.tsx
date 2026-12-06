
'use client';

import type { PanelCeilingCalculationResults, QuoteItem } from "@/types";
import { CircleDollarSign, LayoutPanelLeft, Construction, Baseline, Minus, MoveHorizontal, Package, Pin, Lightbulb, Scissors, Hammer, Plus, Minus as MinusIcon, Link as LinkIcon, Maximize, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PanelCeilingVisualizer from "./panel-ceiling-visualizer";
import QuoteDialog from "./quote-dialog";

type EditableListItemProps = {
  icon: React.ReactNode;
  name: string;
  quantity: number;
  unit: string;
  description: string;
  cost?: number;
  onUpdate: (delta: number) => void;
};

function EditableListItem({ icon, name, quantity, unit, description, cost, onUpdate }: EditableListItemProps) {
  return (
    <li className="flex items-center justify-between p-3 gap-2">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{name}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-7 w-7 sm:h-6 sm:w-6" onClick={() => onUpdate(-1)}><MinusIcon className="h-3 w-3" /></Button>
            <p className="font-bold text-sm w-7 text-center">{quantity.toLocaleString()}</p>
            <Button variant="outline" size="icon" className="h-7 w-7 sm:h-6 sm:w-6" onClick={() => onUpdate(1)}><Plus className="h-3 w-3" /></Button>
            <span className="text-muted-foreground text-[10px] uppercase font-medium hidden sm:inline">{unit}</span>
        </div>
        {cost !== undefined && cost > 0 && (
          <p className="text-xs font-semibold text-accent">
            {cost.toLocaleString('en-US', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 })}
          </p>
        )}
      </div>
    </li>
  );
}

export default function PanelCeilingResults({ results, onUpdateQuantity }: { results: PanelCeilingCalculationResults | null, onUpdateQuantity: (key: keyof PanelCeilingCalculationResults, delta: number) => void }) {
  if (!results || results.panels === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] bg-card rounded-lg border border-dashed mt-4 lg:mt-0">
        <p className="text-muted-foreground text-center p-4">Enter room dimensions and prices to see calculations.</p>
      </div>
    );
  }

  const sqft = results.length * results.width;
  
  const materials = [
    { key: 'panels', name: `PVC Sheets (1ft x ${results.sheetLength}ft)`, quantity: results.panels, unit: "sheets", description: `Color: ${results.panelColor}`, icon: <LayoutPanelLeft className="w-5 h-5 text-primary" />, cost: results.panelsCost },
    { key: 'topCorners', name: "Top Corners", quantity: results.topCorners, unit: "pieces", description: "10ft strips", icon: <Baseline className="w-5 h-5 text-primary" />, cost: results.topCornersCost },
    { key: 'hCorners', name: "H-Corners", quantity: results.hCorners, unit: "pieces", description: "For joining sheets (10ft)", icon: <LinkIcon className="w-5 h-5 text-primary" />, cost: results.hCornersCost },
    { key: 'giL', name: "GI L", quantity: results.giL, unit: "pieces", description: "8ft L-sections", icon: <MoveHorizontal className="w-5 h-5 text-primary" />, cost: results.giLCost },
    { key: 'giC', name: "GI C", quantity: results.giC, unit: "pieces", description: "8ft C-sections", icon: <Minus className="w-5 h-5 text-primary" />, cost: results.giCCost },
    { key: 'rivets', name: "Pop Rivets", quantity: results.rivets, unit: "pcs", description: "150 per 100sqft", icon: <Pin className="w-5 h-5 text-primary" />, cost: results.rivetsCost },
    { key: 'nails', name: "Concrete Nails", quantity: results.nails, unit: "pcs", description: "50 per 100sqft", icon: <Construction className="w-5 h-5 text-primary" />, cost: results.nailsCost },
    { key: 'gum', name: "Powernail Gum", quantity: results.gum, unit: "tubes", description: "1 per 100sqft", icon: <Package className="w-5 h-5 text-primary" />, cost: results.gumCost },
  ];

  const tools = [
    { key: 'ledLights', name: "LED Lights", quantity: results.ledLights, unit: "units", description: "Lighting fixtures", icon: <Lightbulb className="w-5 h-5 text-primary" />, cost: results.ledLightsCost },
    { key: 'superNails', name: "Super Nails", quantity: results.superNails, unit: "pcs", description: "Heavy-duty mounting", icon: <Pin className="w-5 h-5 text-primary" />, cost: results.superNailsCost },
    { key: 'rivetGuns', name: "Rivet Guns", quantity: results.rivetGuns, unit: "units", description: "Hand tool", icon: <Hammer className="w-5 h-5 text-primary" />, cost: results.rivetGunsCost },
    { key: 'paperCutters', name: "Paper Cutters", quantity: results.paperCutters, unit: "units", description: "Cutting tool", icon: <Scissors className="w-5 h-5 text-primary" />, cost: results.paperCuttersCost },
  ].filter(t => t.quantity > 0);

  const customItems = results.customItem1Name ? [
    { key: 'customItem1Qty', name: results.customItem1Name, quantity: results.customItem1Qty, unit: "units", description: "Manually added", icon: <Package className="w-5 h-5 text-primary" />, cost: results.customItem1Cost }
  ] : [];

  const allItemsForQuote: QuoteItem[] = [
    ...materials.map(m => ({ id: m.key, name: m.name, quantity: m.quantity, unit: m.unit, cost: m.cost || 0 })),
    ...tools.map(m => ({ id: m.key, name: m.name, quantity: m.quantity, unit: m.unit, cost: m.cost || 0 })),
    ...customItems.map(m => ({ id: m.key, name: m.name, quantity: m.quantity, unit: m.unit, cost: m.cost || 0 }))
  ].filter(i => i.quantity > 0);

  return (
    <div className="mt-4 lg:mt-0 space-y-6">
      <Card className="bg-primary/5 border-primary/20 shadow-sm">
        <CardContent className="p-4 sm:p-6 text-center">
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Maximize className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Total Coverage</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-foreground">{results.length} × {results.width}</span>
              <span className="text-2xl sm:text-3xl font-bold text-primary"> = {sqft.toLocaleString()} <span className="text-lg">Sqft</span></span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="w-full">
         <QuoteDialog items={allItemsForQuote} projectType="PVC Panel Ceiling" />
      </div>

      {results.showVisualizer && <PanelCeilingVisualizer results={results} />}
      
      <div className="space-y-4">
        <h2 className="text-xl font-bold px-1">Required Materials</h2>
        
        <Card className="overflow-hidden border-none shadow-md">
          <CardHeader className="py-3 px-4 bg-muted/50 border-b">
            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Main Framework & Accessories</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
             <ul className="divide-y divide-border/50">
                {materials.map(({ key, ...rest }) => (
                  <EditableListItem
                    key={key}
                    {...rest}
                    onUpdate={(delta) => onUpdateQuantity(key as any, delta)}
                  />
                ))}
            </ul>
          </CardContent>
        </Card>

        {(tools.length > 0 || customItems.length > 0) && (
          <Card className="overflow-hidden border-none shadow-md">
            <CardHeader className="py-3 px-4 bg-muted/50 border-b">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tools & Manual Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-border/50">
                  {[...tools, ...customItems].map(({ key, ...rest }) => (
                    <EditableListItem
                      key={key}
                      {...rest}
                      onUpdate={(delta) => onUpdateQuantity(key as any, delta)}
                    />
                  ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
      
      {results.totalCost > 0 && (
        <Card className="shadow-lg border-primary/30 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary rounded-full">
                  <CircleDollarSign className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Wholesale Total</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-accent">
                    LKR {results.totalCost.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
