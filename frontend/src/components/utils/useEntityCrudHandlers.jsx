export const useEntityCrudHandlers = (toast, refetch) => {
  const handleApiCall = async (fn, successMsg, errorMsg) => {
    try {
      await fn();
      toast({ title: "Success", description: successMsg });
      refetch?.();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || errorMsg,
      });
    }
  };

  return { handleApiCall };
};
