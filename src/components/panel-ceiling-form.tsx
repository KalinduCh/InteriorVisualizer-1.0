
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
  color: z.enum(['teak', 'burma-teak', 'kithul', 'silverline', 'matte-white', 'grey-wash', 'nadun']).default('teak'),
  
  panelPrice: z.coerce.number().min(0).optional(),
  giBarPrice: z.coerce.number().min(0).optional(),
  wallAnglePrice: z.coerce.number().min(0).optional(),
  screwPrice: z.coerce.number().min(0).optional(),
});

type PanelCeilingFormProps = {
  onCalculate: (results: PanelCeilingCalculationResults | null) => void;
  onReset: () => void;
};

const PVC_PANEL_LENGTH_FT = 10;
const PVC_PANEL_WIDTH_FT = 10 / 12; // 10 inches
const GI_BAR_LENGTH_FT = 12;
const WALL_ANGLE_LENGTH_FT = 10;
const FRAMEWORK_SPACING_FT = 2;

export default function PanelCeilingForm({ onCalculate, onReset }: PanelCeilingFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      length: '' as any,
      width: '' as any,
      panelDirection: 'along_length',
      color: 'teak',
      panelPrice: 0,
      giBarPrice: 0,
      wallAnglePrice: 0,
      screwPrice: 0,
    },
  });

  const { handleSubmit, control, reset, watch, getValues } = form;

  const calculateMaterials = useCallback((values: z.infer<typeof formSchema>) => {
    const { length, width, panelDirection, color } = values;

    if (isNaN(length) || isNaN(width) || length <= 0 || width <= 0) {
      onCalculate(null);
      return;
    }

    const roomArea = length * width;
    const roomPerimeter = 2 * (length + width);

    const panelRunDimension = panelDirection === 'along_length' ? length : width;
    const panelCoverDimension = panelDirection === 'along_length' ? width : length;

    // Panel Calculation
    const panelsPerRow = Math.ceil(panelRunDimension / PVC_PANEL_LENGTH_FT);
    const numRows = Math.ceil(panelCoverDimension / PVC_PANEL_WIDTH_FT);
    const panels = panelsPerRow * numRows;

    // Framework Calculation
    const mainRunnerDimension = panelCoverDimension;
    const crossTeeDimension = panelRunDimension;
    
    const numMainRunners = Math.ceil(crossTeeDimension / FRAMEWORK_SPACING_FT) -1;
    const totalMainRunnerLength = numMainRunners * mainRunnerDimension;
    
    const numCrossTees = Math.ceil(mainRunnerDimension / FRAMEWORK_SPACING_FT) - 1;
    const totalCrossTeeLength = numCrossTees * crossTeeDimension;

    const mainRunners = Math.ceil(totalMainRunnerLength / GI_BAR_LENGTH_FT);
    const crossTees = Math.ceil(totalCrossTeeLength / GI_BAR_LENGTH_FT);

    // Wall Angle Calculation
    const wallAngles = Math.ceil(roomPerimeter / WALL_ANGLE_LENGTH_FT);
    
    // Screw Calculation
    const screwsPerPanel = Math.ceil(panelRunDimension / FRAMEWORK_SPACING_FT) + 1;
    const screws = screwsPerPanel * numRows;

    // Cost Calculation
    const panelsCost = panels * (values.panelPrice || 0);
    const mainRunnersCost = mainRunners * (values.giBarPrice || 0);
    const crossTeesCost = crossTees * (values.giBarPrice || 0);
    const wallAnglesCost = wallAngles * (values.wallAnglePrice || 0);
    const screwsCost = screws * (values.screwPrice || 0);
    
    const totalCost = panelsCost + mainRunnersCost + crossTeesCost + wallAnglesCost + screwsCost;

    const results: PanelCeilingCalculationResults = {
      length,
      width,
      panelDirection,
      color,
      panels,
      mainRunners,
      crossTees,
      wallAngles,
      screws,
      totalCost,
      panelsCost,
      mainRunnersCost,
      crossTeesCost,
      wallAnglesCost,
      screwsCost,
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
      color: 'teak',
      panelPrice: 0,
      giBarPrice: 0,
      wallAnglePrice: 0,
      screwPrice: 0,
    });
    onReset();
  }
  
  return (
    <Card className="shadow-lg">
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Room Dimensions</CardTitle>
            <CardDescription>Enter the length and width of your room in feet.</CardDescription>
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
                      <Input type="number" placeholder="e.g. 12" {...field} value={field.value ?? ''} step="0.1" onChange={(e) => field.onChange(e.target.value === '' ? '' : +e.target.value)} />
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
                      <Input type="number" placeholder="e.g. 12" {...field} value={field.value ?? ''} step="0.1" onChange={(e) => field.onChange(e.target.value === '' ? '' : +e.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
                control={control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Panel Color</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a panel color" />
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
                    <FormMessage />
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
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="along_length" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Run panels along the length of the room
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="along_width" />
                        </FormControl>
                        <FormLabel className="font-normal">
                         Run panels along the width of the room
                        </FormLabel>
                      </FormItem>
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
                 <FormField control={control} name="panelPrice" render={({ field }) => (<FormItem><FormLabel>PVC Panel Price (per 10ft panel)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="giBarPrice" render={({ field }) => (<FormItem><FormLabel>GI Box Bar Price (per 12ft bar)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="wallAnglePrice" render={({ field }) => (<FormItem><FormLabel>Wall Angle Price (per 10ft angle)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
                 <FormField control={control} name="screwPrice" render={({ field }) => (<FormItem><FormLabel>Screw Price (per screw)</FormLabel><FormControl><Input type="number" {...field} step="0.01" /></FormControl></FormItem>)} />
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
