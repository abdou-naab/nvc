"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { cn } from "@/lib/utils";
import { FileDTO } from "@/data/types";
import { Badge, PriorityBadge } from "../ui/badge";

type FilesSearchComboboxProps = {
  disabled?: boolean;
  choosed: FileDTO | undefined;
  setChoosed: Dispatch<SetStateAction<FileDTO | undefined>>;
  files: FileDTO[];
  placeholder?: string;
};

export default function FilesSearchCombobox({
  disabled,
  choosed,
  setChoosed,
  files,
  placeholder = "Select a file",
}: FilesSearchComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );
  const handleOnSelectFile = (hash: string): void => {
    const file = files.find((f) => f.hash === hash);
    if (file) {
      if (choosed?.hash === file.hash) {
        setChoosed(undefined);
        sessionStorage.removeItem("file_choosed_for_file_history_combo_box");
      } else {
        setChoosed(file);
        sessionStorage.setItem(
          "file_choosed_for_file_history_combo_box",
          file.id.toString()
        );
      }
    }
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger disabled={disabled} asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[350px] justify-between"
        >
          <span className="truncate max-w-[280px] text-left">
            {choosed
              ? files.find((file) => file.hash === choosed.hash)?.name
              : placeholder}
          </span>

          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={(val) => setSearch(val)}
            placeholder="search ..."
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearch("");
                setOpen(false);
                setChoosed(undefined);
                sessionStorage.removeItem(
                  "file_choosed_for_file_history_combo_box"
                );
              }
            }}
          />
          <CommandList>
            {filtered.length ? (
              <CommandGroup>
                {filtered.map((file) => (
                  <CommandItem
                    key={file.id}
                    value={file.hash}
                    onSelect={handleOnSelectFile}
                  >
                    <div className="flex justify-between w-full items-center">
                      <div className="flex flex-col gap-1">
                        <span>{file.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {file.directory?.name &&
                            `at  /${file.directory.name}`}
                        </span>
                      </div>
                      {file.isPrFile && (
                        <Badge className="h-fit bg-orange-400 text-white hover:bg-orange-500">
                          PR
                        </Badge>
                      )}
                      {file.isDeleted && (
                        <Badge className="h-fit bg-red-400 text-white hover:bg-red-500">
                          deleted
                        </Badge>
                      )}
                    </div>
                    <Check
                      className={cn(
                        "ml-auto",
                        choosed?.hash === file.hash
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <CommandEmpty>No files found.</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
