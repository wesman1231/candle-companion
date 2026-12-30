import { useEffect, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";

interface searchableSelectProps {
  filter: string[];
  placeholder: string;
  multiple?: boolean;
}
export default function SearchableSelect({ filter, placeholder, multiple }: searchableSelectProps) {
  const elementsPerPage = 20;
  const [page, setPage] = useState(1);

  function loadMore() {
    setPage((prevPage) => prevPage + 1);
  }

  return(
    <>
    <Combobox items={filter} multiple={multiple}>
          <ComboboxInput placeholder={placeholder} />
          <ComboboxContent>
            <ComboboxList>
              {filter.slice(0, page * elementsPerPage).map((item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              ))}
            </ComboboxList>
            <Button onClick={loadMore}>Load More</Button>
            <ComboboxEmpty>No results found.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
    </>
  )
}
