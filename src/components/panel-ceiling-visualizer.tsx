
'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PanelCeilingVisualizerProps = {
  results: PanelCeilingCalculationResults | null;
};

const FRAMEWORK_SPACING_FT = 2;
const PVC_PANEL_WIDTH_FT = 10 / 12;

export default function PanelCeilingVisualizer({ results }: PanelCeilingVisualizerProps) {
  if (!results || !results.length || !results.width) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] sm:min-h-[400px] bg-card rounded-lg border border-dashed mb-8">
        <p className="text-muted-foreground text-center p-4">Enter room dimensions to see the ceiling preview.</p>
      </div>
    );
  }

  const { length, width, panelDirection } = results;
  const aspectRatio = width / length;

  const panelRunDimension = panelDirection === 'along_length' ? length : width;
  const panelCoverDimension = panelDirection === 'along_length' ? width : length;

  const numMainRunners = Math.ceil(panelCoverDimension / FRAMEWORK_SPACING_FT) - 1;
  const numCrossTees = Math.ceil(panelRunDimension / FRAMEWORK_SPACING_FT) - 1;

  const numPanelRows = Math.ceil(panelCoverDimension / PVC_PANEL_WIDTH_FT);
  
  const mainRunnerSpacing = 100 / (numMainRunners + 1);
  const crossTeeSpacing = 100 / (numCrossTees + 1);
  const panelRowSize = 100 / numPanelRows;

  return (
    <div className="mb-8 w-full">
      <h3 className="text-lg font-semibold text-center mb-2">2D Ceiling Preview</h3>
      <Card className="relative overflow-hidden w-full" style={{ aspectRatio }}>
        <CardContent className="p-0 h-full w-full bg-gray-200 dark:bg-gray-800 relative border">
          {/* Framework */}
          <div className={cn(
            "absolute inset-0 flex",
            panelDirection === 'along_length' ? "flex-col justify-around" : "flex-row justify-around"
          )}>
            {Array.from({ length: numMainRunners }).map((_, index) => (
              <div key={`main-${index}`} className={cn(
                "bg-gray-500/50",
                panelDirection === 'along_length' ? "h-px w-full" : "w-px h-full"
              )} />
            ))}
          </div>
          <div className={cn(
            "absolute inset-0 flex",
            panelDirection === 'along_length' ? "flex-row justify-around" : "flex-col justify-around"
          )}>
            {Array.from({ length: numCrossTees }).map((_, index) => (
              <div key={`cross-${index}`} className={cn(
                "bg-gray-500/50",
                 panelDirection === 'along_length' ? "w-px h-full" : "h-px w-full"
              )} />
            ))}
          </div>

          {/* Panels */}
          <div className={cn(
            "absolute inset-0 flex",
            panelDirection === 'along_length' ? "flex-col" : "flex-row"
          )}>
            {Array.from({ length: numPanelRows }).map((_, index) => (
              <div 
                key={`panel-${index}`} 
                className="border-gray-400/50 flex-shrink-0 bg-white/70 dark:bg-zinc-200/70"
                style={{
                   [panelDirection === 'along_length' ? 'height' : 'width']: `${panelRowSize}%`,
                   [panelDirection === 'along_length' ? 'width' : 'height']: '100%',
                   [panelDirection === 'along_length' ? 'borderBottom' : 'borderRight']: '1px solid'
                }}
              />
            ))}
          </div>

        </CardContent>
      </Card>
      <div className="flex justify-between text-sm text-muted-foreground mt-1 px-1">
        <span>Length: {length} ft</span>
        <span>Width: {width} ft</span>
      </div>
    </div>
  );
}
