"use client"

import { useState } from "react"
import { X } from "lucide-react"
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export default function InterestTagSelector(
    {
        INTERESTS,
        selectedTags,
        setSelectedTags,
    }: {
        INTERESTS: string[]
        selectedTags: string[]
        setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>
    })
{
  const [open, setOpen] = useState(false)
  const availableInterests = INTERESTS.filter((tag) => !selectedTags.includes(tag))

  const addTag = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag])
    }
    setOpen(false)
  }

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag))
  }

  return (
    <div className="w-full space-y-3">
      <label className="block text-sm font-medium text-gray-600">
        Select One or multiple interest tags.
      </label>

      {/* Selected Tags */}
      <div className="flex flex-wrap gap-2">
        {selectedTags.length === 0 && (
          <span className="text-gray-400 text-sm">No interests selected.</span>
        )}
        {selectedTags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="flex items-center gap-1 bg-blue-100 text-blue-700 hover:bg-blue-200"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              className="ml-1 -mr-1 p-1 rounded hover:bg-red-50"
              onClick={(e) => {
                e.stopPropagation() // <-- important
                removeTag(tag)
              }}
            >
              <X size={14} />
            </button>
          </Badge>
        ))}
      </div>

      {/* Tag Picker */}
      <Popover className="w-full bg-yellow-500" open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <Button
            variant="outline"
            className="cursor-pointer w-full flex justify-center items-center"
            >
            + Add Interest
            </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-full">
          <Command>
            <CommandList>
              <CommandGroup heading="Suggestions">
                {availableInterests.length === 0 ? (
                <CommandEmpty>All interests selected</CommandEmpty>
                ) : (
                    <CommandGroup>
                    {availableInterests.map((tag) => (
                        <CommandItem
                        key={tag}
                        value={tag}
                        onSelect={() => addTag(tag)}
                        >
                        {tag}
                        </CommandItem>
                    ))}
                    </CommandGroup>
                )}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}