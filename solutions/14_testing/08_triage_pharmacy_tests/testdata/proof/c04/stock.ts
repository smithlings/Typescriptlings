export const openDesk = () => ({
	reserve: async (_pack: string, _customer: string): Promise<void> => {},
	isReserved: async (_pack: string): Promise<boolean> => false,
});
