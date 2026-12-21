import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { filterBunkers } from "@/lib/data/bunkers";
import { bunkerKeys, toApiFilters } from "@/lib/hooks/useBunkers";
import { defaultFilters } from "@/lib/store";
import type { BunkersResponse } from "@/lib/api/types";
import { SearchClient } from "./SearchClient";

// Search filters are not persisted, so the first client render always uses the
// defaults. Seeding that one query lets the list, and its first photo, paint
// from the server HTML instead of waiting for /api/bunkers.
export default function SearchPage() {
    const bunkers = filterBunkers({});
    const initial: BunkersResponse = {
        bunkers,
        total: bunkers.length,
        filters: { location: "", radFree: false },
    };

    const queryClient = new QueryClient();
    queryClient.setQueryData(bunkerKeys.list(toApiFilters(defaultFilters)), initial);

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SearchClient />
        </HydrationBoundary>
    );
}
