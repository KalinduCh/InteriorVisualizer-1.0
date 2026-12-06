'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Maximize } from "lucide-react";

type PanelCeilingVisualizerProps = {
  results: PanelCeilingCalculationResults | null;
};

const colorStyles = {
  'teak': 'bg-[#8B4513] text-white',
  'burma-teak': 'bg-[#5D2906] text-white',
  'kithul': 'bg-[#7A3E3E] text-white',
  'silverline': 'bg-[#D3D3D3] text-black border-slate-400',
  'matte-white': 'bg-white text-black',
  'grey-wash': 'bg-[#BEBEBE] text-black',
  'nadun': 'bg-[#3D1E1E] text-white',
};

const colorHinter = {
  'teak': 'bg-amber-800',
  'burma-teak': 'bg-orange-950',
  'kithul': 'bg-red-950',
  'silverline': 'bg-slate-300',
  'matte-white': 'bg-white border',
  'grey-wash': 'bg-neutral-400',
  'nadun': 'bg-stone-900',
};

export default function PanelCeilingVisualizer({ results }: PanelCeilingVisualizerProps) {
  if (!results || !results.length || !results.width) return null;

  const { length, width, panelDirection, sheetLength, panelColor } = results;
  const aspectRatio = width / length;
  
  // Calculate relative sizes for the visualization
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
                "relative transition-colors duration-500",
                panelDirection === 'along_length' ? "h-full border-r last:border-r-0" : "w-full border-b last:border-b-0",
                colorStyles[panelColor]
              )}
              style={panelDirection === 'along_length' ? { flex: 1, borderRightColor: 'rgba(0,0,0,0.1)' } : { height: `${100/numPanels}%`, borderBottomColor: 'rgba(0,0,0,0.1)' }}
            >
              {/* Texture Hint */}
              <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(90deg,transparent_95%,rgba(0,0,0,0.2)_100%)]" />

              {/* Joint Indicator */}
              {hasJoints && (
                <div 
                  className={cn(
                    "absolute bg-red-600/60 z-10 shadow-[0_0_8px_rgba(255,0,0,0.4)]",
                    panelDirection === 'along_length' ? "w-full h-0.5 left-0" : "h-full w-0.5 top-0"
                  )}
                  style={panelDirection === 'along_length' ? { top: `${jointPosition}%` } : { left: `${jointPosition}%` }}
                />
              )}
            </div>
          ))}

          {/* Label Overlays */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <span className={cn("text-3xl font-black rotate-[-45deg] uppercase", panelColor === 'matte-white' ? 'text-black' : 'text-white')}>
              {panelColor.replace('-', ' ')}
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4 mt-4 text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">
          <div className="flex items-center gap-1.5">
             <div className={cn("w-3 h-3 border rounded-sm", colorHinter[panelColor])} />
             <span>1ft {panelColor.replace('-', ' ')} Sheet</span>
          </div>
          {hasJoints && (
            <div className="flex items-center gap-1.5">
               <div className="w-4 h-1 bg-red-500 rounded-full" />
               <span>H-Corner Joint</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
             <Maximize className="w-3 h-3" />
             <span>{width}ft x {length}ft</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
