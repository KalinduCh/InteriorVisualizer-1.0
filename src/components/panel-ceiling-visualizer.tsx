'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PanelCeilingVisualizerProps = {
  results: PanelCeilingCalculationResults | null;
};

export default function PanelCeilingVisualizer({ results }: PanelCeilingVisualizerProps) {
  if (!results || !results.length || !results.width) return null;

  const { length, width, panelDirection, sheetLength } = results;
  const aspectRatio = width / length;
  
  // Calculate relative sizes for the visualization
  // Each panel is 1ft wide
  const panelSpan = panelDirection === 'along_length' ? width : length;
  const panelLength = panelDirection === 'along_length' ? length : width;
  
  const numPanels = Math.ceil(panelSpan);
  const panels = Array.from({ length: numPanels });
  
  // Joint calculation
  const hasJoints = panelLength > sheetLength;
  const jointPosition = (sheetLength / panelLength) * 100;

  return (
    <Card className="overflow-hidden border-none shadow-md bg-muted/30">
      <CardHeader className="py-2 px-4 border-b bg-muted/50">
        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Ceiling Layout Preview</CardTitle>
      </CardHeader>
      <CardContent className="p-4 flex flex-col items-center justify-center">
        <div 
          className="relative bg-background border-2 border-border shadow-inner overflow-hidden flex"
          style={{ 
            aspectRatio,
            width: '100%',
            maxWidth: '300px',
            flexDirection: panelDirection === 'along_length' ? 'row' : 'col'
          }}
        >
          {/* Panels */}
          {panels.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "border-border relative",
                panelDirection === 'along_length' ? "h-full border-r last:border-r-0" : "w-full border-b last:border-b-0"
              )}
              style={panelDirection === 'along_length' ? { flex: 1 } : { height: `${100/numPanels}%` }}
            >
              {/* Joint Indicator */}
              {hasJoints && (
                <div 
                  className={cn(
                    "absolute bg-red-500/40 z-10",
                    panelDirection === 'along_length' ? "w-full h-0.5 left-0" : "h-full w-0.5 top-0"
                  )}
                  style={panelDirection === 'along_length' ? { top: `${jointPosition}%` } : { left: `${jointPosition}%` }}
                />
              )}
            </div>
          ))}

          {/* Label Overlays */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
            <span className="text-4xl font-black rotate-[-45deg] uppercase">PVC Panel</span>
          </div>
        </div>
        
        <div className="flex gap-4 mt-3 text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
          <div className="flex items-center gap-1">
             <div className="w-2 h-2 border border-border" />
             <span>1ft Panel</span>
          </div>
          {hasJoints && (
            <div className="flex items-center gap-1">
               <div className="w-2 h-0.5 bg-red-500/50" />
               <span>H-Corner Joint</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
