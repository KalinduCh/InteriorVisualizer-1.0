
'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import WallDesignerListItem from "./wall-designer-list-item";
import { CircleDollarSign, LayoutPanelLeft, Construction, Baseline, Minus, MoveHorizontal, Package, Pin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PanelCeilingResults({ results }: { results: PanelCeilingCalculationResults | null }) {
  if (!results || results.panels === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] bg-card rounded-lg border border-dashed mt-8 lg:mt-0">
        <p className="text-muted-foreground text-center p-4">Enter room dimensions and prices to see the required materials and costs.</p>
      </div>
    );
  }
  
  const materials = [
    { name: `PVC Sheets (1ft x ${results.sheetLength}ft)`, quantity: results.panels, unit: "sheets", description: "Based on SQFT coverage", icon: <LayoutPanelLeft className="w-6 h-6 text-primary" />, cost: results.panelsCost },
    { name: "Top Corners", quantity: results.topCorners, unit: "pieces", description: "10ft pieces for edges", icon: <Baseline className="w-6 h-6 text-primary" />, cost: results.topCornersCost },
    { name: "GI L", quantity: results.giL, unit: "pieces", description: "8ft L-sections", icon: <MoveHorizontal className="w-6 h-6 text-primary" />, cost: results.giLCost },
    { name: "GI C", quantity: results.giC, unit: "pieces", description: "8ft C-sections (SQFT/8)", icon: <Minus className="w-6 h-6 text-primary" />, cost: results.giCCost },
    { name: "Pop Rivets", quantity: results.rivets, unit: "pcs", description: "150 per 100sqft", icon: <Pin className="w-6 h-6 text-primary" />, cost: results.rivetsCost },
    { name: "Concrete Nails", quantity: results.nails, unit: "pcs", description: "50 per 100sqft", icon: <Construction className="w-6 h-6 text-primary" />, cost: results.nailsCost },
    { name: "Powernail Gum", quantity: results.gum, unit: "tubes", description: "1 per 100sqft", icon: <Package className="w-6 h-6 text-primary" />, cost: results.gumCost },
  ];

  return (
    <div className="mt-8 lg:mt-0">
      <h2 className="text-2xl font-bold mb-4 text-center md:text-left">Required Materials & Costs</h2>
      
      <div className="space-y-2">
        <Card>
          <CardContent className="p-0">
             <ul className="divide-y">
                {materials.map((material) => (
                  <WallDesignerListItem
                    key={material.name}
                    name={material.name}
                    quantity={material.quantity}
                    unit={material.unit}
                    icon={material.icon}
                    description={material.description}
                    cost={material.cost}
                  />
                ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      
      {results.totalCost !== undefined && results.totalCost > 0 && (
        <Card className="mt-8 shadow-lg">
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
            <p className="text-sm text-muted-foreground mt-1">Includes all calculated materials.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
