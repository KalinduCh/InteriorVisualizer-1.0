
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
import type { PanelCeilingCalculationResults } from "@/types";

const formSchema = z.object({
  length: z.coerce.number().positive({ message: "Length must be a positive number." }).min(1),
  width: z.coerce.number().positive({ message: "Width must be a positive number." }).min(1),
  panelDirection: z.enum(['along_length', 'along_width']).default('along_length'),
  sheetSize: z.enum(['10', '12']).default('10'),

  panelPrice: z.coerce.number().min(0).default(0),
  topCornerPrice: z.coerce.number().min(0).default(0),
  giLPrice: z.coerce.number().min(0).default(0),
  giCPrice: z.coerce.number().min(0).default(0),
  rivetPrice: z.coerce.number().min(0).default(0),
  nailPrice: z.coerce.number().min(0).default(0),
  gumPrice: z.coerce.number().min(0).default(0),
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
      panelPrice: 0,
      topCornerPrice: 0,
      giLPrice: 0,
      giCPrice: 0,
      rivetPrice: 0,
      nailPrice: 0,
      gumPrice: 0,
    },
  });

  const { handleSubmit, control, reset, watch, getValues } = form;

  const calculateMaterials = useCallback((values: z.infer<typeof formSchema>) => {
    const { length, width, sheetSize } = values;

    if (isNaN(length) || isNaN(width) || length <= 0 || width <= 0) {
      onCalculate(null);
      return;
    }

    const sqft = length * width;
    const perimeter = 2 * (length + width);
    const sheetLength = parseInt(sheetSize);

    // Sheets: SQFT / sheetLength (since width is 1ft)
    const panels = Math.ceil(sqft / sheetLength);
    
    // Top Corner (10ft): Perimeter / 10
    const topCorners = Math.ceil(perimeter / 10);
    
    // GI L (8ft): Perimeter / 8
    const giL = Math.ceil(perimeter / 8);
    
    // GI C (8ft): SQFT / 8
    const giC = Math.ceil(sqft / 8);
    
    // Pop Rivet per 100sqft is 150
    const rivets = Math.ceil((sqft / 100) * 150);
    
    // Concrete nails per 100sqft is 50
    const nails = Math.ceil((sqft / 100) * 50);
    
    // Powernail Gum: 1 for 100sqft
    const gum = Math.ceil(sqft / 100);

    // Cost Calculation
    const panelsCost = panels * values.panelPrice;
    const topCornersCost = topCorners * values.topCornerPrice;
    const giLCost = giL * values.giLPrice;
    const giCCost = giC * values.giCPrice;
    const rivetsCost = rivets * values.rivetPrice;
    const nailsCost = nails * values.nailPrice;
    const gumCost = gum * values.gumPrice;
    
    const totalCost = panelsCost + topCornersCost + giLCost + giCCost + rivetsCost + nailsCost + gumCost;

    const results: PanelCeilingCalculationResults = {
      length,
      width,
      panelDirection: values.panelDirection,
      sheetLength,
      panels,
      topCorners,
      giL,
      giC,
      rivets,
      nails,
      gum,
      panelsCost,
      topCornersCost,
      giLCost,
      giCCost,
      rivetsCost,
      nailsCost,
      gumCost,
      totalCost,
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
      panelPrice: 0,
      topCornerPrice: 0,
      giLPrice: 0,
      giCPrice: 0,
      rivetPrice: 0,
      nailPrice: 0,
      gumPrice: 0,
    });
    onReset();
  }
  
  return (
    <Card className="shadow-lg">
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Flat Ceiling Dimensions & Size</CardTitle>
            <CardDescription>Enter dimensions and select sheet size.</CardDescription>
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
            
            <FormField
              control={control}
              name="sheetSize"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Sheet Size</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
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
                  <FormLabel>Panel Direction</FormLabel>
                  <FormControl>
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                      <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="along_length" /></FormControl><FormLabel className="font-normal">Run panels along the length</FormLabel></FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0"><FormControl><RadioGroupItem value="along_width" /></FormControl><FormLabel className="font-normal">Run panels along the width</FormLabel></FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          
          <Accordion type="single" collapsible className="w-full px-6" defaultValue="item-1">
            <AccordionItem value="item-1">
              <AccordionTrigger>Material Prices</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                 <FormField control={control} name="panelPrice" render={({ field }) => (<FormItem><FormLabel>PVC Sheet Price</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="topCornerPrice" render={({ field }) => (<FormItem><FormLabel>Top Corner Price (10ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="giLPrice" render={({ field }) => (<FormItem><FormLabel>GI L Price (8ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="giCPrice" render={({ field }) => (<FormItem><FormLabel>GI C Price (8ft)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="rivetPrice" render={({ field }) => (<FormItem><FormLabel>Pop Rivet Price (per piece)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="nailPrice" render={({ field }) => (<FormItem><FormLabel>Concrete Nail Price (per piece)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="gumPrice" render={({ field }) => (<FormItem><FormLabel>Powernail Gum Price</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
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
