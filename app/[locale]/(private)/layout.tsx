import AppWrapper from "@/components/AppWrapper"


export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppWrapper>
      {children}
    </AppWrapper>
  )
}
