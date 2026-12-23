import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
} from '@/components/ui/drawer';

import SearchableSelect from "../SearchableSelect/SearchableSelect"

import { HamburgerMenuButton } from "../icons/HamburgerMenuButton"

import { useEffect, useState } from "react";

export default function Filters() {
  useEffect(() => {
    async function fetchFilters() {
      const results = await getCandleFilters();
      setNames(results.filters.candle_names);
      setBrands(results.filters.candle_brands);
      setFragrances(results.filters.fragrances);
      setFragranceNotes(results.filters.fragrance_notes);
    }
    fetchFilters();
  }, []);
  
  async function getCandleFilters(){
    const req = await fetch(`${import.meta.env.VITE_API_URL}/api/candles/filters`);
    const filters = await req.json();
    console.log(filters);
    return filters;
  }
  
  const [names, setNames] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [fragrances, setFragrances] = useState<string[]>([]);
  const [fragranceNotes, setFragranceNotes] = useState<string[]>([]);

  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger
        render={<HamburgerMenuButton></HamburgerMenuButton>}
      />

      <DrawerContent>
        <SearchableSelect options={names} placeholder="Name" />
        <SearchableSelect options={brands} placeholder="Brand" />
        <SearchableSelect options={fragrances} placeholder="Fragrance" />
        <SearchableSelect options={fragranceNotes} placeholder="Fragrance Note" />
      </DrawerContent>
    </Drawer>
  );
}