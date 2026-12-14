export const useIsHome = () => {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()

  return computed(() => getRouteBaseName(route) === "index")
}
