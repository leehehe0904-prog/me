"use client";

import { usePathname } from "next/navigation";
import { langOf } from "./i18n";

export const useLang = () => langOf(usePathname());
