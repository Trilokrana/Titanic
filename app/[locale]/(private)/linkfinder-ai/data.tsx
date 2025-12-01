"use client";

import React from "react";
import LinkfinderAi from "./index";
import SearchId from "./[searchId]";
import Cart from "./cart";

interface DataProps {
    slug?: string[];
}

export default function Data({ slug }: DataProps) {

    if (!slug || slug.length === 0) {
        return <LinkfinderAi />;
    }

    if (slug[0] === "cart") {
        return <Cart />;
    }
    return <SearchId params={{ searchId: slug[0] }} />;
}