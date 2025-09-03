
import type { PanelCeilingCalculationResults } from "@/types";
import WallDesignerListItem from "./wall-designer-list-item";
import { CircleDollarSign, LayoutPanelLeft, Construction, Baseline, Minus, MoveHorizontal, Lightbulb } from "lucide-react";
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
    { name: `PVC Ceiling Panels`, quantity: results.panels, unit: "panels", description: "Standard 10ft panels", icon: <LayoutPanelLeft className="w-6 h-6 text-primary" />, cost: results.panelsCost },
    { name: "Main Runners", quantity: results.mainRunners, unit: "bars", description: "12ft GI box bars", icon: <MoveHorizontal className="w-6 h-6 text-primary" />, cost: results.mainRunnersCost },
    { name: "Cross Tees", quantity: results.crossTees, unit: "bars", description: "12ft GI box bars", icon: <Minus className="w-6 h-6 text-primary" />, cost: results.crossTeesCost },
    { name: "Wall Angles", quantity: results.wallAngles, unit: "angles", description: "10ft L-shaped angles", icon: <Baseline className="w-6 h-6 text-primary" />, cost: results.wallAnglesCost },
    { name: "Screws", quantity: results.screws, unit: "screws", description: "For fixing panels to framework", icon: <Construction className="w-6 h-6 text-primary" />, cost: results.screwsCost },
  ];

  if (results.ledStripMeters > 0) {
      materials.push({
          name: "LED Strip",
          quantity: results.ledStripMeters,
          unit: "meters",
          description: `For box ceiling (${results.ledColor})`,
          icon: <Lightbulb className="w-6 h-6 text-primary" />,
          cost: results.ledStripCost
      })
  }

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
