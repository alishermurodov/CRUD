// Filters.tsx

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";

import {
  ChevronDown,
  Grid2X2,
  Menu,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const Filters = ({
  viewMode,
  onViewModeChange,
  searchTerm,
  onSearchChange,
  completedFilter,
  onCompletedChange,
  totalResults,
}: any) => {

    
  return (
    <div className="sm:flex sm:justify-between sm:items-center my-2 md:my-0">
      <InputGroup className="max-w-[270px] h-[35px] border-blue-400">
        <InputGroupInput
          placeholder="Search here"
          value={searchTerm}
          onChange={(e) =>
            onSearchChange(e.target.value)
          }
        />

        <InputGroupAddon>
          <Search color="blue" />
        </InputGroupAddon>

        <InputGroupAddon align="inline-end">
          {totalResults} results
        </InputGroupAddon>
      </InputGroup>

      <div className="my-1 flex items-center gap-4">
        <ToggleGroup
          variant="outline"
          type="single"
          value={viewMode}
          onValueChange={(value) =>
            value && onViewModeChange(value)
          }
        >
          <ToggleGroupItem value="all" >
            <Menu />
          </ToggleGroupItem>

          <ToggleGroupItem value="grid">
            <Grid2X2 />
          </ToggleGroupItem>
        </ToggleGroup>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              className="w-[180px] justify-between"
            >
              {completedFilter === null
                ? "All Tasks"
                : completedFilter
                  ? "Completed"
                  : "Not Completed"}

              <ChevronDown className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() =>
                onCompletedChange(null)
              }
            >
              All
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                onCompletedChange(true)
              }
            >
              Completed
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                onCompletedChange(false)
              }
            >
              Not Completed
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};