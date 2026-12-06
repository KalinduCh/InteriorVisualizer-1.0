
'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import { CircleDollarSign, LayoutPanelLeft, Construction, Baseline, Minus, MoveHorizontal, Package, Pin, Lightbulb, Scissors, Hammer, Plus, Minus as MinusIcon, Link as LinkIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
    <li className="flex items-center justify-between p-3">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
          {icon}
        </div>
        <div>
          <p className="font-semibold text-sm">{name}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdate(-1)}><MinusIcon className="h-3 w-3" /></Button>
            <p className="font-bold text-sm w-8 text-center">{quantity.toLocaleString()}</p>
            <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdate(1)}><Plus className="h-3 w-3" /></Button>
            <span className="text-muted-foreground text-xs">{unit}</span>
        </div>
        <div className="text-right min-w-[80px]">
          {cost !== undefined && cost > 0 && (
            <p className="text-xs font-medium">
              {cost.toLocaleString('en-US', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 })}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export default function PanelCeilingResults({ results, onUpdateQuantity }: { results: PanelCeilingCalculationResults | null, onUpdateQuantity: (key: keyof PanelCeilingCalculationResults, delta: number) => void }) {
  if (!results || results.panels === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] bg-card rounded-lg border border-dashed mt-8 lg:mt-0">
        <p className="text-muted-foreground text-center p-4">Enter room dimensions and prices to see the required materials and costs.</p>
      </div>
    );
  }
  
  const materials = [
    { key: 'panels', name: `PVC Sheets (1ft x ${results.sheetLength}ft)`, quantity: results.panels, unit: "sheets", description: "Standard coverage", icon: <LayoutPanelLeft className="w-6 h-6 text-primary" />, cost: results.panelsCost },
    { key: 'topCorners', name: "Top Corners", quantity: results.topCorners, unit: "pieces", description: "10ft pieces", icon: <Baseline className="w-6 h-6 text-primary" />, cost: results.topCornersCost },
    { key: 'hCorners', name: "H-Corners", quantity: results.hCorners, unit: "pieces", description: "For joining sheets (10ft)", icon: <LinkIcon className="w-6 h-6 text-primary" />, cost: results.hCornersCost },
    { key: 'giL', name: "GI L", quantity: results.giL, unit: "pieces", description: "8ft L-sections", icon: <MoveHorizontal className="w-6 h-6 text-primary" />, cost: results.giLCost },
    { key: 'giC', name: "GI C", quantity: results.giC, unit: "pieces", description: "8ft C-sections", icon: <Minus className="w-6 h-6 text-primary" />, cost: results.giCCost },
    { key: 'rivets', name: "Pop Rivets", quantity: results.rivets, unit: "pcs", description: "150 per 100sqft", icon: <Pin className="w-6 h-6 text-primary" />, cost: results.rivetsCost },
    { key: 'nails', name: "Concrete Nails", quantity: results.nails, unit: "pcs", description: "50 per 100sqft", icon: <Construction className="w-6 h-6 text-primary" />, cost: results.nailsCost },
    { key: 'gum', name: "Powernail Gum", quantity: results.gum, unit: "tubes", description: "1 per 100sqft", icon: <Package className="w-6 h-6 text-primary" />, cost: results.gumCost },
  ];

  const tools = [
    { key: 'ledLights', name: "LED Lights", quantity: results.ledLights, unit: "units", description: "Additional lighting", icon: <Lightbulb className="w-6 h-6 text-primary" />, cost: results.ledLightsCost },
    { key: 'superNails', name: "Super Nails", quantity: results.superNails, unit: "pcs", description: "Mounting hardware", icon: <Pin className="w-6 h-6 text-primary" />, cost: results.superNailsCost },
    { key: 'rivetGuns', name: "Rivet Guns", quantity: results.rivetGuns, unit: "units", description: "Application tool", icon: <Hammer className="w-6 h-6 text-primary" />, cost: results.rivetGunsCost },
    { key: 'paperCutters', name: "Paper Cutters", quantity: results.paperCutters, unit: "units", description: "Cutting tool", icon: <Scissors className="w-6 h-6 text-primary" />, cost: results.paperCuttersCost },
  ].filter(t => t.quantity > 0);

  const customItems = results.customItem1Name ? [
    { key: 'customItem1Qty', name: results.customItem1Name, quantity: results.customItem1Qty, unit: "units", description: "Manual item", icon: <Package className="w-6 h-6 text-primary" />, cost: results.customItem1Cost }
  ] : [];

  return (
    <div className="mt-8 lg:mt-0">
      <h2 className="text-2xl font-bold mb-4 text-center md:text-left">Required Materials & Costs</h2>
      
      <div className="space-y-6">
        <Card>
          <CardHeader className="py-3 bg-muted/30">
            <CardTitle className="text-sm font-bold uppercase tracking-wider">Ceiling Materials</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
             <ul className="divide-y">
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
          <Card>
            <CardHeader className="py-3 bg-muted/30">
              <CardTitle className="text-sm font-bold uppercase tracking-wider">Additional Items & Tools</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y">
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
      
      {results.totalCost !== undefined && results.totalCost > 0 && (
        <Card className="mt-8 shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleDollarSign className="w-8 h-8 text-primary" />
              Estimated Total Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-4xl md:text-5xl font-bold text-accent">
              LKR {results.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <p className="text-sm text-muted-foreground mt-1">Includes all calculated and manually adjusted items.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
