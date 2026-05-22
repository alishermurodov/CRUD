import React, { useState } from "react";

import { ChevronDown, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Addtask } from "../tasks/Addtask/Addtask";

const Header = () => {
  const [open, setopen] = useState(false);
  const toggleAddModal = () => {
    setopen((prev) => !prev);
  };

  return (
    <>
      <header className="flex justify-between">
        <div className="flex justify-start items-center gap-2">
          <h3 className="scroll-m-20 text-xl md:text-2xl font-semibold tracking-tight">
            Movadex Project
          </h3>
          <ChevronDown className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={toggleAddModal}
          >
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full border-dashed border-blue-600"
            >
              <PlusIcon color="blue" />
            </Button>
            <p className="text-[12px] text-blue-700 font-bold">Add task</p>
          </div>
          <div className="hidden sm:block sm:flex items-center gap-4">
            <div className="flex flex-row flex-wrap items-center gap-6 md:gap-12">
              <AvatarGroup className="grayscale">
                <Avatar>
                  <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt="@shadcn"
                  />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarImage
                    src="https://github.com/maxleiter.png"
                    alt="@maxleiter"
                  />
                  <AvatarFallback>LR</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarImage
                    src="https://github.com/evilrabbit.png"
                    alt="@evilrabbit"
                  />
                  <AvatarFallback>ER</AvatarFallback>
                </Avatar>
                <Avatar>
                  <AvatarImage
                    src="https://github.com/maxleiter.png"
                    alt="@maxleiter"
                  />
                  <AvatarFallback>LR</AvatarFallback>
                </Avatar>
                <AvatarGroupCount>T</AvatarGroupCount>
              </AvatarGroup>
            </div>
            <Button
              variant="secondary"
              size="icon-xs"
              className="rounded-full border border-blue-600 text-[12px] text-blue-700 font-bold"
            >
              5
            </Button>
          </div>
        </div>
      </header>
      <Addtask open={open} setOpen={setopen} />
    </>
  );
};

export default Header;
