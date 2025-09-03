
'use client';

import type { PanelCeilingCalculationResults } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PanelCeilingVisualizerProps = {
  results: PanelCeilingCalculationResults | null;
};

const PVC_PANEL_WIDTH_FT = 10 / 12;

const panelColorMap: Record<string, string> = {
  'teak': 'bg-yellow-800',
  'burma-teak': 'bg-amber-700',
  'kithul': 'bg-gray-800',
  'silverline': 'bg-gray-200',
  'matte-white': 'bg-white',
  'grey-wash': 'bg-gray-400',
  'nadun': 'bg-orange-900',
};

const panelVeinMap: Record<string, string> = {
  'teak': 'bg-[linear-gradient(105deg,transparent_49.5%,#a16207_50%,transparent_50.5%)] opacity-20',
  'burma-teak': 'bg-[repeating-linear-gradient(180deg,_rgba(0,0,0,0.1),_rgba(0,0,0,0.1)_1px,_transparent_1px,_transparent_5px)]',
  'kithul': 'bg-[repeating-linear-gradient(120deg,_transparent,_transparent_5px,_#404040_5px,_#404040_10px)] opacity-10',
  'silverline': 'bg-[repeating-linear-gradient(0deg,_transparent,_transparent_10px,_#a0a0a0_10px,_#a0a0a0_11px)]',
  'matte-white': '',
  'grey-wash': 'bg-[linear-gradient(105deg,transparent_49.5%,#71717a_50%,transparent_50.5%)] opacity-10',
  'nadun': 'bg-[linear-gradient(105deg,transparent_49.5%,#7c2d12_50%,transparent_50.5%)] opacity-20',
};

const ledGlowMap = {
    'warm-white': 'shadow-[0_0_25px_8px_rgba(255,214,148,0.6)]',
    'cool-white': 'shadow-[0_0_25px_8px_rgba(200,220,255,0.7)]',
}

const Panel = ({ color, direction }: { color: string, direction: 'row' | 'col' }) => (
    <div className={cn("flex-shrink-0 relative w-full h-full", panelColorMap[color])}>
        <div className={cn("absolute inset-0", panelVeinMap[color])} />
        <div className={cn("absolute inset-0 border-black/20", direction === 'row' ? 'border-b' : 'border-r')} />
    </div>
);


export default function PanelCeilingVisualizer({ results }: PanelCeilingVisualizerProps) {
  if (!results || !results.length || !results.width) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] sm:min-h-[400px] bg-card rounded-lg border border-dashed mb-8">
        <p className="text-muted-foreground text-center p-4">Enter room dimensions to see the ceiling preview.</p>
      </div>
    );
  }

  const { length, width, panelDirection, primaryColor, secondaryColor, designStyle, boxWidthFt, useLed, ledColor } = results;
  const aspectRatio = width / length;

  const panelCoverDimension = panelDirection === 'along_length' ? width : length;
  const numPanelRows = Math.ceil(panelCoverDimension / PVC_PANEL_WIDTH_FT);
  const panelRowSize = 100 / numPanelRows;

  const flexDir = panelDirection === 'along_length' ? 'flex-col' : 'flex-row';
  const panelDim = panelDirection === 'along_length' ? { height: `${panelRowSize}%`, width: '100%' } : { width: `${panelRowSize}%`, height: '100%' };
  const panelBorderDir = panelDirection === 'along_length' ? 'row' : 'col';


  const renderPanels = (count: number, color: string) => (
      Array.from({ length: count }).map((_, index) => (
          <div key={`panel-${index}`} style={panelDim} >
            <Panel color={color} direction={panelBorderDir} />
          </div>
      ))
  );
  
  const boxWidthPercent = (boxWidthFt / width) * 100;
  const boxHeightPercent = (boxWidthFt / length) * 100;
  
  const innerWidth = 100 - (2 * boxWidthPercent);
  const innerHeight = 100 - (2 * boxHeightPercent);

  const numBorderPanelsWidth = Math.ceil(boxWidthFt / PVC_PANEL_WIDTH_FT);
  const numBorderPanelsLength = Math.ceil(boxWidthFt / PVC_PANEL_WIDTH_FT);
  const numInnerPanels = numPanelRows - (2 * (panelDirection === 'along_length' ? numBorderPanelsLength : numBorderPanelsWidth));


  return (
    <div className="mb-8 w-full">
      <h3 className="text-lg font-semibold text-center mb-2">2D Ceiling Preview</h3>
      <Card className="relative overflow-hidden w-full" style={{ aspectRatio }}>
        <CardContent className="p-0 h-full w-full bg-gray-200 dark:bg-gray-800 relative border">
          
          {/* Panels */}
          <div className={cn("absolute inset-0 flex", flexDir)}>
             {designStyle === 'flat' && renderPanels(numPanelRows, primaryColor)}
             {designStyle === 'box' && secondaryColor && (
                <div className="w-full h-full relative flex" style={{ flexDirection: flexDir }}>
                    {/* Top/Left Border */}
                    <div className="flex" style={{ flexDirection: flexDir, flexBasis: panelDirection === 'along_length' ? `${boxHeightPercent}%` : `${boxWidthPercent}%` }}>
                       {renderPanels(panelDirection === 'along_length' ? numBorderPanelsLength : numBorderPanelsWidth, secondaryColor)}
                    </div>
                    {/* Center Area + Side Borders */}
                    <div className="flex" style={{ flex: 1, flexDirection: panelDirection === 'along_length' ? 'row' : 'col' }}>
                        {/* Left/Top Border of Inner Box */}
                        <div className="flex" style={{ flexDirection: flexDir, flexBasis: panelDirection === 'along_length' ? `${boxWidthPercent}%` : `${boxHeightPercent}%` }}>
                             {renderPanels(numInnerPanels, secondaryColor)}
                        </div>
                        {/* Inner Box */}
                        <div className="relative flex" style={{ flex: 1, flexDirection: flexDir }}>
                             {renderPanels(numInnerPanels, primaryColor)}
                             {useLed && (
                                <div className={cn(
                                    "absolute inset-0 border-2 border-transparent",
                                    ledGlowMap[ledColor]
                                )} />
                             )}
                        </div>
                        {/* Right/Bottom Border of Inner Box */}
                        <div className="flex" style={{ flexDirection: flexDir, flexBasis: panelDirection === 'along_length' ? `${boxWidthPercent}%` : `${boxHeightPercent}%` }}>
                            {renderPanels(numInnerPanels, secondaryColor)}
                        </div>
                    </div>
                     {/* Bottom/Right Border */}
                    <div className="flex" style={{ flexDirection: flexDir, flexBasis: panelDirection === 'along_length' ? `${boxHeightPercent}%` : `${boxWidthPercent}%` }}>
                       {renderPanels(panelDirection === 'along_length' ? numBorderPanelsLength : numBorderPanelsWidth, secondaryColor)}
                    </div>
                </div>
             )}
          </div>

          {/* Lighting Sheen Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.3)_0%,rgba(255,255,255,0)_60%)]" />

        </CardContent>
      </Card>
      <div className="flex justify-between text-sm text-muted-foreground mt-1 px-1">
        <span>Length: {length} ft</span>
        <span>Width: {width} ft</span>
      </div>
    </div>
  );
}
