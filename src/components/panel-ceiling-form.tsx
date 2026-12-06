'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useEffect, useCallback } from "react";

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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { PanelCeilingCalculationResults, PanelCeilingColor } from "@/types";

const formSchema = z.object({
  length: z.coerce.number().positive({ message: "Length must be a positive number." }).min(1),
  width: z.coerce.number().positive({ message: "Width must be a positive number." }).min(1),
  panelDirection: z.enum(['along_length', 'along_width']).default('along_length'),
  sheetSize: z.enum(['10', '12']).default('10'),
  panelColor: z.enum(['teak', 'burma-teak', 'kithul', 'silverline', 'matte-white', 'grey-wash', 'nadun']).default('teak'),
  showVisualizer: z.boolean().default(false),

  panelPrice: z.coerce.number().min(0).default(0),
  topCornerPrice: z.coerce.number().min(0).default(0),
  hCornerPrice: z.coerce.number().min(0).default(0),
  giLPrice: z.coerce.number().min(0).default(0),
  giCPrice: z.coerce.number().min(0).default(0),
  rivetPrice: z.coerce.number().min(0).default(0),
  nailPrice: z.coerce.number().min(0).default(0),
  gumPrice: z.coerce.number().min(0).default(0),

  // Additional Items
  ledLights: z.coerce.number().min(0).default(0),
  ledLightPrice: z.coerce.number().min(0).default(0),
  superNails: z.coerce.number().min(0).default(0),
  superNailPrice: z.coerce.number().min(0).default(0),
  rivetGuns: z.coerce.number().min(0).default(0),
  rivetGunPrice: z.coerce.number().min(0).default(0),
  paperCutters: z.coerce.number().min(0).default(0),
  paperCutterPrice: z.coerce.number().min(0).default(0),

  customItem1Name: z.string().optional(),
  customItem1Qty: z.coerce.number().min(0).default(0),
  customItem1Price: z.coerce.number().min(0).default(0),
});

type PanelCeilingFormProps = {
  onCalculate: (results: PanelCeilingCalculationResults | null) => void;
  onReset: () => void;
};

export default function PanelCeilingForm({ onCalculate, onReset }: PanelCeilingFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      length: '' as any,
      width: '' as any,
      panelDirection: 'along_length',
      sheetSize: '10',
      panelColor: 'teak',
      showVisualizer: false,
      panelPrice: 0,
      topCornerPrice: 0,
      hCornerPrice: 0,
      giLPrice: 0,
      giCPrice: 0,
      rivetPrice: 0,
      nailPrice: 0,
      gumPrice: 0,
      ledLights: 0,
      ledLightPrice: 0,
      superNails: 0,
      superNailPrice: 0,
      rivetGuns: 0,
      rivetGunPrice: 0,
      paperCutters: 0,
      paperCutterPrice: 0,
      customItem1Name: '',
      customItem1Qty: 0,
      customItem1Price: 0,
    },
  });

  const { handleSubmit, control, reset, watch, getValues } = form;

  const calculateMaterials = useCallback((values: z.infer<typeof formSchema>) => {
    const { length, width, sheetSize, panelDirection } = values;

    if (isNaN(length) || isNaN(width) || length <= 0 || width <= 0) {
      onCalculate(null);
      return;
    }

    const sqft = length * width;
    const perimeter = 2 * (length + width);
    const sheetLength = parseInt(sheetSize);

    // Panel calculation
    const panels = Math.ceil(sqft / sheetLength);
    
    // Corners and Framework
    const topCorners = Math.ceil(perimeter / 10);
    const giL = Math.ceil(perimeter / 8);
    const giC = Math.ceil(sqft / 8);

    // H-Corner logic for joints
    const span = panelDirection === 'along_length' ? length : width;
    const widthPerp = panelDirection === 'along_length' ? width : length;
    const jointsPerRow = Math.floor((span - 0.01) / sheetLength);
    const hCorners = jointsPerRow > 0 ? Math.ceil((jointsPerRow * widthPerp) / 10) : 0;

    // Hardware
    const rivets = Math.ceil((sqft / 100) * 150);
    const nails = Math.ceil((sqft / 100) * 50);
    const gum = Math.ceil(sqft / 100);

    // Costs
    const panelsCost = panels * values.panelPrice;
    const topCornersCost = topCorners * values.topCornerPrice;
    const hCornersCost = hCorners * values.hCornerPrice;
    const giLCost = giL * values.giLPrice;
    const giCCost = giC * values.giCPrice;
    const rivetsCost = rivets * values.rivetPrice;
    const nailsCost = nails * values.nailPrice;
    const gumCost = gum * values.gumPrice;
    
    const ledLightsCost = (values.ledLights || 0) * (values.ledLightPrice || 0);
    const superNailsCost = (values.superNails || 0) * (values.superNailPrice || 0);
    const rivetGunsCost = (values.rivetGuns || 0) * (values.rivetGunPrice || 0);
    const paperCuttersCost = (values.paperCutters || 0) * (values.paperCutterPrice || 0);
    const customItem1Cost = (values.customItem1Qty || 0) * (values.customItem1Price || 0);

    const totalCost = panelsCost + topCornersCost + hCornersCost + giLCost + giCCost + rivetsCost + nailsCost + gumCost + 
                      ledLightsCost + superNailsCost + rivetGunsCost + paperCuttersCost + customItem1Cost;

    const results: PanelCeilingCalculationResults = {
      length,
      width,
      panelDirection,
      sheetLength,
      panelColor: values.panelColor as PanelCeilingColor,
      showVisualizer: values.showVisualizer,
      panels,
      topCorners,
      hCorners,
      giL,
      giC,
      rivets,
      nails,
      gum,
      ledLights: values.ledLights,
      superNails: values.superNails,
      rivetGuns: values.rivetGuns,
      paperCutters: values.paperCutters,
      customItem1Name: values.customItem1Name,
      customItem1Qty: values.customItem1Qty,
      customItem1Price: values.customItem1Price,
      panelsCost,
      topCornersCost,
      hCornersCost,
      giLCost,
      giCCost,
      rivetsCost,
      nailsCost,
      gumCost,
      ledLightsCost,
      superNailsCost,
      rivetGunsCost,
      paperCuttersCost,
      customItem1Cost,
      totalCost,
      prices: {
        panel: values.panelPrice,
        topCorner: values.topCornerPrice,
        hCorner: values.hCornerPrice,
        giL: values.giLPrice,
        giC: values.giCPrice,
        rivet: values.rivetPrice,
        nail: values.nailPrice,
        gum: values.gumPrice,
        ledLight: values.ledLightPrice,
        superNail: values.superNailPrice,
        rivetGun: values.rivetGunPrice,
        paperCutter: values.paperCutterPrice,
        customItem1: values.customItem1Price,
      }
    };
    
    onCalculate(results);
  }, [onCalculate]);

  useEffect(() => {
    const subscription = watch(() => {
      calculateMaterials(getValues());
    });
    calculateMaterials(getValues());
    
    return () => subscription.unsubscribe();
  }, [watch, calculateMaterials, getValues]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    calculateMaterials(values);
  }
  
  const handleResetClick = () => {
    reset({
      length: '' as any,
      width: '' as any,
      panelDirection: 'along_length',
      sheetSize: '10',
      panelColor: 'teak',
      showVisualizer: false,
      panelPrice: 0,
      topCornerPrice: 0,
      hCornerPrice: 0,
      giLPrice: 0,
      giCPrice: 0,
      rivetPrice: 0,
      nailPrice: 0,
      gumPrice: 0,
      ledLights: 0,
      ledLightPrice: 0,
      superNails: 0,
      superNailPrice: 0,
      rivetGuns: 0,
      rivetGunPrice: 0,
      paperCutters: 0,
      paperCutterPrice: 0,
      customItem1Name: '',
      customItem1Qty: 0,
      customItem1Price: 0,
    });
    onReset();
  }
  
  return (
    <Card className="shadow-lg">
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Flat Ceiling Dimensions & Size</CardTitle>
            <CardDescription>Enter dimensions and select configuration.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={control}
                name="length"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Length (ft)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 10" {...field} value={field.value ?? ''} step="0.1" onChange={(e) => field.onChange(e.target.value === '' ? '' : +e.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Width (ft)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 10" {...field} value={field.value ?? ''} step="0.1" onChange={(e) => field.onChange(e.target.value === '' ? '' : +e.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={control}
                name="sheetSize"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Sheet Size</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="10" /></FormControl><FormLabel className="font-normal">1ft x 10ft</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="12" /></FormControl><FormLabel className="font-normal">1ft x 12ft</FormLabel></FormItem>
                      </RadioGroup>
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="panelDirection"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Running Along</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="along_length" /></FormControl><FormLabel className="font-normal">Length</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="along_width" /></FormControl><FormLabel className="font-normal">Width</FormLabel></FormItem>
                      </RadioGroup>
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <FormField
                control={control}
                name="panelColor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sheet Color / Style</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a color" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="teak">Teak</SelectItem>
                        <SelectItem value="burma-teak">Burma Teak</SelectItem>
                        <SelectItem value="kithul">Kithul</SelectItem>
                        <SelectItem value="silverline">Silverline</SelectItem>
                        <SelectItem value="matte-white">Matte White</SelectItem>
                        <SelectItem value="grey-wash">Grey Wash</SelectItem>
                        <SelectItem value="nadun">Nadun</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="showVisualizer"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Show Visualizer</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          
          <Accordion type="multiple" className="w-full px-6" defaultValue={["item-1"]}>
            <AccordionItem value="item-1">
              <AccordionTrigger>Material Prices</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                 <FormField control={control} name="panelPrice" render={({ field }) => (<FormItem><FormLabel>PVC Sheet Price</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="topCornerPrice" render={({ field }) => (<FormItem><FormLabel>Top Corner Price (10ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="hCornerPrice" render={({ field }) => (<FormItem><FormLabel>H-Corner Price (10ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="giLPrice" render={({ field }) => (<FormItem><FormLabel>GI L Price (8ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="giCPrice" render={({ field }) => (<FormItem><FormLabel>GI C Price (8ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="rivetPrice" render={({ field }) => (<FormItem><FormLabel>Pop Rivet Price (per piece)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="nailPrice" render={({ field }) => (<FormItem><FormLabel>Concrete Nail Price (per piece)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="gumPrice" render={({ field }) => (<FormItem><FormLabel>Powernail Gum Price</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger>Additional Items & Tools</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={control} name="ledLights" render={({ field }) => (<FormItem><FormLabel>LED Lights (Qty)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                  <FormField control={control} name="ledLightPrice" render={({ field }) => (<FormItem><FormLabel>Price/Light</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={control} name="superNails" render={({ field }) => (<FormItem><FormLabel>Super Nails (Qty)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                  <FormField control={control} name="superNailPrice" render={({ field }) => (<FormItem><FormLabel>Price/Nail</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={control} name="rivetGuns" render={({ field }) => (<FormItem><FormLabel>Rivet Guns (Qty)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                  <FormField control={control} name="rivetGunPrice" render={({ field }) => (<FormItem><FormLabel>Price/Gun</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={control} name="paperCutters" render={({ field }) => (<FormItem><FormLabel>Paper Cutters (Qty)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                  <FormField control={control} name="paperCutterPrice" render={({ field }) => (<FormItem><FormLabel>Price/Cutter</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                </div>
                <div className="space-y-2 border-t pt-4">
                  <FormField control={control} name="customItem1Name" render={({ field }) => (<FormItem><FormLabel>Manual Item Name</FormLabel><FormControl><Input placeholder="e.g. Scaffolding" {...field} /></FormControl></FormItem>)} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={control} name="customItem1Qty" render={({ field }) => (<FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                    <FormField control={control} name="customItem1Price" render={({ field }) => (<FormItem><FormLabel>Price/Unit</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                  </div>
                </div>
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
