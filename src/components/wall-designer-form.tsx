
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { useCallback, useEffect } from "react";
import { PlusCircle, Trash2 } from 'lucide-react';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { WallDesignerCalculationResults, Cupboard } from "@/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

const featureAreaSchema = z.object({
    width: z.coerce.number().min(0).optional(),
    height: z.coerce.number().min(0).optional(),
    designType: z.enum(['texture', 'marble-sheet']).default('texture'),
    texture: z.enum(['black-gold', 'white-gold', 'white-blue-gold', 'white-dark-gold']).default('black-gold'),
    marbleSheet: z.enum(['marble-1', 'marble-2', 'marble-3', 'marble-4', 'marble-5', 'marble-6']).default('marble-1'),
    blur: z.boolean().default(false),
    cost: z.coerce.number().min(0).optional(),
});

const tvSchema = z.object({
    enabled: z.boolean().default(false),
    size: z.coerce.number().optional(),
    position: z.enum(['center', 'top', 'bottom', 'left', 'right']).default('center'),
});

const cupboardSchema = z.object({
    id: z.string(),
    orientation: z.enum(['vertical', 'horizontal']).default('vertical'),
    position: z.enum(['top', 'bottom', 'left', 'right', 'manual']).default('manual'),
    width: z.coerce.number().min(1).default(2),
    height: z.coerce.number().min(1).default(8),
    depth: z.coerce.number().min(1).default(1),
    top: z.coerce.number().default(0),
    left: z.coerce.number().default(0),
    color: z.enum(['white-gold', 'teak', 'black-gold', 'light-brown']).default('teak'),
    shelves: z.coerce.number().min(0).default(4),
    backlight: z.enum(['none', 'inside', 'outside']).default('none'),
    cost: z.coerce.number().min(0).default(0),
});

const formSchema = z.object({
  wallWidth: z.coerce.number().positive({ message: "Width must be a positive number." }).min(1),
  wallHeight: z.coerce.number().positive({ message: "Height must be a positive number." }).min(1),
  
  panelColor: z.enum(['white-gold', 'teak', 'black-gold', 'light-brown']).default('teak'),
  panelType: z.enum(['6-inch', '1-ft']).default('6-inch'),
  panelPrice: z.coerce.number().min(0).default(0),
  
  featureArea: featureAreaSchema.optional(),
  cupboards: z.array(cupboardSchema),

  clipsPerPanel: z.coerce.number().min(3).max(5).default(3),
  clipPrice: z.coerce.number().min(0).default(0),
  screwPrice: z.coerce.number().min(0).default(0),
  plugPrice: z.coerce.number().min(0).default(0),

  superNails: z.coerce.number().min(0).default(0),
  superNailPrice: z.coerce.number().min(0).default(0),
  
  ledStripPricePerMeter: z.coerce.number().min(0).default(0),
  ledColor: z.enum(['warm-white', 'cool-white']).default('warm-white'),
  useLed: z.boolean().default(false),
  tv: tvSchema,

  laborCost: z.coerce.number().min(0).default(0),
});

type WallDesignerFormProps = {
  onCalculate: (results: WallDesignerCalculationResults | null) => void;
  onReset: () => void;
};

export default function WallDesignerForm({ onCalculate, onReset }: WallDesignerFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      wallWidth: 10,
      wallHeight: 9.5,
      panelType: '6-inch',
      panelColor: 'teak',
      panelPrice: 0,
      cupboards: [],
      clipsPerPanel: 3,
      clipPrice: 0,
      screwPrice: 0,
      plugPrice: 0,
      superNails: 0,
      superNailPrice: 0,
      ledStripPricePerMeter: 0,
      ledColor: 'warm-white',
      useLed: false,
      laborCost: 0,
      tv: { enabled: true, size: 55, position: 'center' },
      featureArea: {
          width: 5,
          height: 8,
          designType: 'texture',
          texture: 'black-gold',
          blur: false,
          cost: 0,
      }
    },
  });

  const { control, reset, watch, getValues, handleSubmit, setValue } = form;

  const { fields: cupboardFields, append: appendCupboard, remove: removeCupboard } = useFieldArray({
    control,
    name: "cupboards"
  });

  const calculateMaterials = useCallback((values: z.infer<typeof formSchema>) => {
    const { wallWidth, wallHeight, panelType, panelColor, featureArea, cupboards } = values;

    if (isNaN(wallWidth) || isNaN(wallHeight) || wallWidth <= 0 || wallHeight <= 0) {
      onCalculate(null);
      return;
    }
    
    const PANEL_HEIGHT = 9.5;
    const panelWidthInFeet = panelType === '1-ft' ? 1 : 0.5;

    const featureAreaWidth = featureArea?.width ?? 0;
    const panelWallWidth = wallWidth - featureAreaWidth;
    
    const panelsForWidth = Math.ceil(panelWallWidth / panelWidthInFeet);
    let totalPanelsNeeded = 0;
    
    if (wallHeight <= PANEL_HEIGHT) {
        totalPanelsNeeded = panelsForWidth;
    } else {
        const extensionsPerPanel = Math.floor(PANEL_HEIGHT / (wallHeight - PANEL_HEIGHT));
        totalPanelsNeeded = panelsForWidth + Math.ceil(panelsForWidth / extensionsPerPanel);
    }
    
    const panels = Array(totalPanelsNeeded).fill({ color: panelColor });
    const panelsCost = totalPanelsNeeded * (values.panelPrice || 0);
    
    const clipsPerPanel = values.clipsPerPanel || 3;
    const clips = totalPanelsNeeded * clipsPerPanel;
    const screws = clips;
    const rollPlugs = clips;
    
    const ledStripMeters = (values.useLed && featureArea?.width && featureArea.height) ? Math.ceil((featureArea.width + featureArea.height) * 2 * 0.3048) : 0;
    
    const laborCost = values.laborCost || 0;

    const featureAreaCost = values.featureArea?.cost || 0;
    const clipsCost = clips * (values.clipPrice || 0);
    const screwsCost = screws * (values.screwPrice || 0);
    const plugsCost = rollPlugs * (values.plugPrice || 0);
    const ledStripCost = ledStripMeters * (values.ledStripPricePerMeter || 0);
    const superNailsCost = (values.superNails || 0) * (values.superNailPrice || 0);
    const cupboardsCost = cupboards.reduce((acc, cupboard) => acc + (cupboard.cost || 0), 0);
    
    const totalCost = panelsCost + featureAreaCost + clipsCost + screwsCost + plugsCost + ledStripCost + laborCost + superNailsCost + cupboardsCost;
    
    const results: WallDesignerCalculationResults = {
      wallWidth,
      wallHeight,
      panelType,
      panelColor,
      panels,
      panelsNeeded: totalPanelsNeeded,
      clips,
      screws,
      rollPlugs,
      superNails: values.superNails,
      featureArea: values.featureArea,
      ledStripMeters,
      ledColor: values.ledColor,
      tv: values.tv,
      cupboards: values.cupboards,
      laborCost: laborCost,
      totalCost,
      panelsCost,
      featureAreaCost,
      clipsCost,
      screwsCost,
      plugsCost,
      superNailsCost,
      ledStripCost,
      cupboardsCost,
    };
    onCalculate(results);
  }, [onCalculate]);
  
  useEffect(() => {
    const subscription = watch(() => {
      calculateMaterials(getValues());
    });
    calculateMaterials(getValues());
    return () => subscription.unsubscribe();
  }, [watch, getValues, calculateMaterials]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    calculateMaterials(values);
  }
  
  const handleResetClick = () => {
    reset();
    onReset();
  }
  
  const useTv = watch('tv.enabled');
  const featureAreaDesignType = watch('featureArea.designType');

  return (
    <Card className="shadow-lg">
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Wall Designer</CardTitle>
            <CardDescription>Enter dimensions and materials for your feature wall.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={control}
                name="wallWidth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wall Width (ft)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 10" {...field} step="0.1" value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? undefined : +e.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="wallHeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wall Height (ft)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 9.5" {...field} step="0.1" value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? undefined : +e.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField control={control} name="panelPrice" render={({ field }) => (<FormItem><FormLabel>Price per Fluted Panel</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
          </CardContent>

          <Accordion type="multiple" className="w-full px-6" defaultValue={['item-1', 'item-2', 'item-3', 'item-4']}>
            <AccordionItem value="item-1">
                <AccordionTrigger>Panel Configuration</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                    <FormField control={control} name="panelType" render={({ field }) => (<FormItem><FormLabel>Panel Size</FormLabel><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4 pt-2"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="6-inch" /></FormControl><FormLabel className="font-normal">6-inch</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="1-ft" /></FormControl><FormLabel className="font-normal">1-ft</FormLabel></FormItem></RadioGroup></FormItem>)} />
                    <FormField control={control} name="panelColor" render={({ field }) => (<FormItem><FormLabel>Panel Color</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="white-gold">White &amp; Gold</SelectItem><SelectItem value="teak">Teak</SelectItem><SelectItem value="black-gold">Black &amp; Gold</SelectItem><SelectItem value="light-brown">Light Brown</SelectItem></SelectContent></Select></FormItem>)} />
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
                <AccordionTrigger>Feature Area</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                     <div className="grid grid-cols-2 gap-4">
                        <FormField control={control} name="featureArea.width" render={({ field }) => (<FormItem><FormLabel>Width (ft)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} step="0.1" /></FormControl></FormItem>)} />
                        <FormField control={control} name="featureArea.height" render={({ field }) => (<FormItem><FormLabel>Height (ft)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} step="0.1" /></FormControl></FormItem>)} />
                    </div>
                    <FormField control={control} name="featureArea.designType" render={({ field }) => (<FormItem><FormLabel>Design Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="texture">Texture</SelectItem><SelectItem value="marble-sheet">Marble Sheet</SelectItem></SelectContent></Select></FormItem>)} />

                    {featureAreaDesignType === 'texture' && (
                         <FormField control={control} name="featureArea.texture" render={({ field }) => (<FormItem><FormLabel>Texture</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="black-gold">Black Gold Marble</SelectItem><SelectItem value="white-gold">White Gold Marble</SelectItem><SelectItem value="white-blue-gold">White Blue Gold</SelectItem><SelectItem value="white-dark-gold">White Dark Gold</SelectItem></SelectContent></Select></FormItem>)} />
                    )}
                    {featureAreaDesignType === 'marble-sheet' && (
                         <FormField control={control} name="featureArea.marbleSheet" render={({ field }) => (<FormItem><FormLabel>Marble Sheet</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="marble-1">Marble Design 1</SelectItem><SelectItem value="marble-2">Marble Design 2</SelectItem><SelectItem value="marble-3">Marble Design 3</SelectItem><SelectItem value="marble-4">Marble Design 4</SelectItem><SelectItem value="marble-5">Marble Design 5</SelectItem><SelectItem value="marble-6">Marble Design 6</SelectItem></SelectContent></Select></FormItem>)} />
                    )}
                    <FormField control={control} name="featureArea.cost" render={({ field }) => (<FormItem><FormLabel>Material Cost</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} /></FormControl></FormItem>)} />
                     <div className="flex items-center space-x-2">
                        <FormField control={control} name="featureArea.blur" render={({ field }) => (<FormItem><FormControl><Switch id="blur-switch" checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                        <label htmlFor="blur-switch" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Enable Glass/Blur Effect</label>
                    </div>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger>Cupboards &amp; Shelving</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                {cupboardFields.map((field, index) => {
                   const position = watch(`cupboards.${index}.position`);
                   const orientation = watch(`cupboards.${index}.orientation`);
                   
                   return (
                       <div key={field.id} className="space-y-4 p-3 border rounded-lg relative">
                          <div className="flex justify-between items-center">
                            <h4 className="font-medium text-sm">Cupboard {index + 1}</h4>
                            <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => removeCupboard(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                           <div className="grid grid-cols-2 gap-4">
                                <FormField control={control} name={`cupboards.${index}.position`} render={({ field }) => (<FormItem><FormLabel>Position</FormLabel><Select onValueChange={(value) => { field.onChange(value); if (value === 'top' || value === 'bottom') { setValue(`cupboards.${index}.orientation`, 'horizontal'); } else if (value === 'left' || value === 'right') { setValue(`cupboards.${index}.orientation`, 'vertical'); } }} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="manual">Manual</SelectItem><SelectItem value="top">Top</SelectItem><SelectItem value="bottom">Bottom</SelectItem><SelectItem value="left">Left</SelectItem><SelectItem value="right">Right</SelectItem></SelectContent></Select></FormItem>)} />
                                <FormField control={control} name={`cupboards.${index}.orientation`} render={({ field }) => (<FormItem><FormLabel>Orientation</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="vertical">Vertical</SelectItem><SelectItem value="horizontal">Horizontal</SelectItem></SelectContent></Select></FormItem>)} />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                               <FormField control={control} name={`cupboards.${index}.width`} render={({ field }) => (<FormItem><FormLabel>{orientation === 'horizontal' ? 'Width (ft)' : 'Depth (ft)'}</FormLabel><FormControl><Input type="number" {...field} step="0.1" /></FormControl></FormItem>)} />
                               <FormField control={control} name={`cupboards.${index}.height`} render={({ field }) => (<FormItem><FormLabel>{orientation === 'horizontal' ? 'Depth (ft)' : 'Height (ft)'}</FormLabel><FormControl><Input type="number" {...field} step="0.1" /></FormControl></FormItem>)} />
                           </div>
                           <div className={cn("grid grid-cols-2 gap-4", position !== 'manual' && 'hidden')}>
                               <FormField control={control} name={`cupboards.${index}.left`} render={({ field }) => (<FormItem><FormLabel>Offset Left (ft)</FormLabel><FormControl><Input type="number" {...field} step="0.1" /></FormControl></FormItem>)} />
                               <FormField control={control} name={`cupboards.${index}.top`} render={({ field }) => (<FormItem><FormLabel>Offset Top (ft)</FormLabel><FormControl><Input type="number" {...field} step="0.1" /></FormControl></FormItem>)} />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <FormField control={control} name={`cupboards.${index}.color`} render={({ field }) => (<FormItem><FormLabel>Color</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="white-gold">White Gold</SelectItem><SelectItem value="teak">Teak</SelectItem><SelectItem value="black-gold">Black Gold</SelectItem><SelectItem value="light-brown">Light Brown</SelectItem></SelectContent></Select></FormItem>)} />
                              <FormField control={control} name={`cupboards.${index}.shelves`} render={({ field }) => (<FormItem><FormLabel>Shelves</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                           </div>
                            <FormField control={control} name={`cupboards.${index}.backlight`} render={({ field }) => (<FormItem><FormLabel>Backlight</FormLabel><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4 pt-2"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="none" /></FormControl><FormLabel className="font-normal">None</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="inside" /></FormControl><FormLabel className="font-normal">Inside</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="outside" /></FormControl><FormLabel className="font-normal">Outside</FormLabel></FormItem></RadioGroup></FormItem>)} />
                           <FormField control={control} name={`cupboards.${index}.cost`} render={({ field }) => (<FormItem><FormLabel>Cost</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                       </div>
                    )
                })}
                <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendCupboard({ id: `cupboard-${Date.now()}`, orientation: 'vertical', position: 'manual', width: 2, height: 8, depth: 1, top: 1, left: 1, color: 'teak', shelves: 4, backlight: 'none', cost: 0 })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Cupboard
                </Button>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger>Panel Fittings</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <FormField
                    control={control}
                    name="clipsPerPanel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Clips per Panel</FormLabel>
                        <Select onValueChange={(value) => field.onChange(+value)} defaultValue={String(field.value)}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select clips per panel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="3">3 (Standard)</SelectItem>
                            <SelectItem value="4">4</SelectItem>
                            <SelectItem value="5">5</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <FormField control={control} name="clipPrice" render={({ field }) => (<FormItem><FormLabel>Clip Price</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
                    <FormField control={control} name="screwPrice" render={({ field }) => (<FormItem><FormLabel>Screw Price</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
                    <FormField control={control} name="plugPrice" render={({ field }) => (<FormItem><FormLabel>Plug Price</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
                  </div>
                 <div className="grid grid-cols-2 gap-4">
                  <FormField control={control} name="superNails" render={({ field }) => (<FormItem><FormLabel>Super Nails</FormLabel><FormControl><Input type="number" placeholder="Qty" {...field} /></FormControl></FormItem>)} />
                  <FormField control={control} name="superNailPrice" render={({ field }) => (<FormItem><FormLabel>Price/Nail</FormLabel><FormControl><Input type="number" placeholder="Price" {...field} step="0.01" /></FormControl></FormItem>)} />
                </div>
              </AccordionContent>
            </AccordionItem>

             <AccordionItem value="item-5">
                <AccordionTrigger>TV &amp; Lighting</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                  <div className="space-y-4 p-4 border rounded-md">
                      <div className="flex items-center justify-between">
                        <FormLabel>TV Preview</FormLabel>
                        <FormField control={control} name="tv.enabled" render={({ field }) => (<FormItem><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                      </div>
                      { useTv && (
                        <>
                            <FormField
                              control={control}
                              name="tv.size"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>TV Size (Diagonal)</FormLabel>
                                  <Select onValueChange={(value) => field.onChange(+value)} defaultValue={String(field.value)}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                      <SelectItem value="32">32 inches</SelectItem>
                                      <SelectItem value="42">42 inches</SelectItem>
                                      <SelectItem value="50">50 inches</SelectItem>
                                      <SelectItem value="55">55 inches</SelectItem>
                                      <SelectItem value="65">65 inches</SelectItem>
                                      <SelectItem value="75">75 inches</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={control}
                              name="tv.position"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>TV Position</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                      <SelectItem value="center">Center</SelectItem>
                                      <SelectItem value="top">Top</SelectItem>
                                      <SelectItem value="bottom">Bottom</SelectItem>
                                      <SelectItem value="left">Left</SelectItem>
                                      <SelectItem value="right">Right</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                        </>
                      )}
                  </div>
                  <div className="space-y-4 p-4 border rounded-md">
                      <div className="flex items-center justify-between">
                        <FormLabel>Feature Area LED Lighting</FormLabel>
                        <FormField control={control} name="useLed" render={({ field }) => (<FormItem><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                      </div>
                       { watch('useLed') && (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <FormField control={control} name="ledStripPricePerMeter" render={({ field }) => (<FormItem><FormLabel>Price/Meter</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
                            <FormField control={control} name="ledColor" render={({ field }) => (<FormItem><FormLabel>LED Color</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="warm-white">Warm White</SelectItem><SelectItem value="cool-white">Cool White</SelectItem></SelectContent></Select></FormItem>)} />
                          </div>
                        </>
                      )}
                  </div>
                </AccordionContent>
             </AccordionItem>
             <AccordionItem value="item-6">
              <AccordionTrigger>Labor &amp; Other Costs</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                 <FormField control={control} name="laborCost" render={({ field }) => (<FormItem><FormLabel>Estimated Labor Cost</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} step="0.01" /></FormControl></FormItem>)} />
              </AccordionContent>
             </AccordionItem>
          </Accordion>

          <CardFooter className="flex flex-col sm:flex-row gap-2 pt-6">
            <Button type="submit" className="flex-1">Calculate</Button>
            <Button type="button" variant="secondary" onClick={handleResetClick} className="flex-1">Reset</Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
