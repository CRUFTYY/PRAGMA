import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyTitle,
} from "@/components/ui/empty";
import { HomeIcon } from "lucide-react";

export function NotFound() {
    return (
        <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4">
            <Empty>
                <EmptyHeader>
                    <h1 className="sr-only">Página no encontrada</h1>
                    <EmptyTitle aria-hidden="true" className="mask-b-from-20% mask-b-to-80% font-extrabold text-9xl">
                        404
                    </EmptyTitle>
                    <EmptyDescription className="-mt-8 text-balance text-foreground/80">
                        La página que buscás no existe o cambió de lugar.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <div className="flex gap-2">
                        <Button asChild>
                            <Link href="/">
                                <HomeIcon className="size-4 mr-2" data-icon="inline-start" aria-hidden="true" />
                                Ir al inicio
                            </Link>
                        </Button>
                    </div>
                </EmptyContent>
            </Empty>
        </div>
    );
}
