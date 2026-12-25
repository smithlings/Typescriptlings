import { type Basket, Links } from "./link.ts";

export interface Shop {
	url: string;
	names: Record<string, string>;
}

export const share = (basket: Basket, { url, names }: Shop): string => new Links(url, names).make(basket);
export const show = (link: string, { url, names }: Shop): string[] => new Links(url, names).read(link);
