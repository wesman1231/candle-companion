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
    async function fetchData() {
      const data = await getCandleFilters();
      setNames(data.filters.candle_names);
      setBrands(data.filters.candle_brands);
      setFragrances(data.filters.fragrances);
      setFragranceNotes(data.filters.fragrance_notes);
    }
    fetchData();
  }, []);
  
  async function getCandleFilters(){
    const req = await fetch(`${import.meta.env.VITE_API_URL}/api/candles/filters`);
    const candles = await req.json();
    console.log(candles);
    return candles;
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