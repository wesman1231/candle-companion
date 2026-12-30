import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
} from '@/components/ui/drawer';
import SearchableSelect from "../SearchableSelect/SearchableSelect";

import { HamburgerMenuButtonIcon } from "../icons/HamburgerMenuButton";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function Filters() {
  const [filters, setFilters] = useState({
    candleNames: [],
    fragrances: [],
    fragranceNotes: [],
    candleBrands: [],
  });
  
  useEffect(() => {
    const fetchFilters = async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/candles/filters`);
      const results = await response.json();
      console.log(results);
      setFilters(results);
    };
    fetchFilters();
  }, []);

  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button className="bg-white" variant="secondary"><HamburgerMenuButtonIcon /></Button>} />
      <DrawerContent>
        <SearchableSelect filter={filters.candleNames} placeholder="Candle Name" multiple={false} />
        <SearchableSelect filter={filters.fragrances} placeholder="Fragrances" multiple={true} />
        <SearchableSelect filter={filters.candleBrands} placeholder="Brand Names" multiple={true} />
      </DrawerContent>
    </Drawer>
  )
}
