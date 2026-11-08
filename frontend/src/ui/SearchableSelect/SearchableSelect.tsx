import { useState } from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

export default function SearchableSelect({ options, placeholder }: { options: string[], placeholder?: string }) {
  const [search, setSearch] = useState("")

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Combobox items={options}>
      <ComboboxInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
      />

      <ComboboxContent>
        <ComboboxList>
          {filteredOptions.map((item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          ))}
        </ComboboxList>

        {filteredOptions.length === 0 && (
          <ComboboxEmpty>No options found.</ComboboxEmpty>
        )}
      </ComboboxContent>
    </Combobox>
  )
}