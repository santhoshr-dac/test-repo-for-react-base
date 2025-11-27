import { Page, PageContent, PageHeader } from '@/components/ui'
import { Card } from '@/components/ui/card'
// import { MapVariant1 } from '../components/MapVariant1'
import { MapVariant2 } from '../components/MapVariant2'
import { MapVariant1 } from '../components/MapVariant1'

function MapsShowcasePage() {
  return (
    <>
      <Page>
        <PageHeader title="Maps" description="Explore our map features" />
        <PageContent>
          <div className="space-y-8">
            <Card>
              <div className="p-4">
                <h3 className="text-lg font-semibold mb-2">Building Details</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select an address to zoom to the building, then click on it to view details
                </p>
                <MapVariant1 />
              </div>
            </Card>

            <Card>
              <div className="p-4">
                <h3 className="text-lg font-semibold mb-2">Panel Dropper</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select an address to zoom to the building, then use the panel dropper to visualize solar panels on the roof
                </p>
                <MapVariant2 />
              </div>
            </Card>
          </div>
        </PageContent>
      </Page>
    </>
  )
}
export default MapsShowcasePage
