import React from "react";
import Data from "./data";


interface PageProps {
    params: {
        slug?: string[];
    };
}

export default function Page({ params }: PageProps) {
    return <Data slug={params.slug} />;
}