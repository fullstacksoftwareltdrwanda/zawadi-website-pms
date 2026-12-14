import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#1E2A32',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E3E7E4',
    paddingBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F3B4C',
  },
  subtitle: {
    fontSize: 10,
    color: '#5E8C8A',
    marginTop: 4,
  },
  section: {
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F3B4C',
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E3E7E4',
    paddingBottom: 3,
  },
  subHeading: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#5F6B73',
    marginTop: 6,
    marginBottom: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
    marginTop: 2,
    borderTopWidth: 0.5,
    borderTopColor: '#E3E7E4',
    fontWeight: 'bold',
  },
  muted: {
    color: '#5F6B73',
  },
  footer: {
    position: 'absolute',
    bottom: 28,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#5F6B73',
    borderTopWidth: 1,
    borderTopColor: '#E3E7E4',
    paddingTop: 8,
  },
})

export interface OwnerReportProps {
  ownerName: string
  period: string
  properties: Array<{ title: string; status: string; ref: string }>
  leases: Array<{
    property: string
    tenant: string
    amount: number
    currency: 'RWF' | 'USD'
    period: string
  }>
  maintenance: Array<{
    title: string
    property: string
    cost: number
    currency: 'RWF' | 'USD'
    status: string
    priority: string
  }>
  documentCount: number
}

function groupByCurrency<T extends { currency: 'RWF' | 'USD' }>(items: T[]) {
  const rwf = items.filter((i) => i.currency === 'RWF')
  const usd = items.filter((i) => i.currency === 'USD')
  return [
    { currency: 'RWF' as const, items: rwf },
    { currency: 'USD' as const, items: usd },
  ].filter((g) => g.items.length > 0)
}

export function OwnerReportDocument({
  ownerName,
  period,
  properties,
  leases,
  maintenance,
  documentCount,
}: OwnerReportProps) {
  const leaseGroups = groupByCurrency(leases)
  const maintenanceGroups = groupByCurrency(maintenance)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>ZAWADI HOMES · Owner Report</Text>
          <Text style={styles.subtitle}>
            Owner: {ownerName} | Period: {period}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Properties ({properties.length})</Text>
          {properties.length === 0 ? (
            <Text style={styles.muted}>No properties assigned to this owner.</Text>
          ) : (
            properties.map((p, i) => (
              <View key={i} style={styles.row}>
                <Text>
                  {p.ref} · {p.title}
                </Text>
                <Text>{p.status.replace(/_/g, ' ')}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Leases (Grouped by Currency)</Text>
          {leaseGroups.length === 0 ? (
            <Text style={styles.muted}>No active leases during this period.</Text>
          ) : (
            leaseGroups.map((group) => {
              const subtotal = group.items.reduce((acc, item) => acc + item.amount, 0)
              return (
                <View key={group.currency} style={{ marginBottom: 8 }}>
                  <Text style={styles.subHeading}>{group.currency} Leases</Text>
                  {group.items.map((l, idx) => (
                    <View key={idx} style={styles.row}>
                      <Text>
                        {l.property} · Tenant: {l.tenant}
                      </Text>
                      <Text>
                        {l.amount.toLocaleString('en-US')} {l.currency} / {l.period}
                      </Text>
                    </View>
                  ))}
                  <View style={styles.subtotalRow}>
                    <Text>Subtotal ({group.currency})</Text>
                    <Text>
                      {subtotal.toLocaleString('en-US')} {group.currency}
                    </Text>
                  </View>
                </View>
              )
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Maintenance in Period (Grouped by Currency)
          </Text>
          {maintenanceGroups.length === 0 ? (
            <Text style={styles.muted}>No maintenance requests recorded in this period.</Text>
          ) : (
            maintenanceGroups.map((group) => {
              const subtotal = group.items.reduce((acc, item) => acc + (item.cost || 0), 0)
              return (
                <View key={group.currency} style={{ marginBottom: 8 }}>
                  <Text style={styles.subHeading}>{group.currency} Maintenance</Text>
                  {group.items.map((m, idx) => (
                    <View key={idx} style={styles.row}>
                      <Text>
                        {m.title} ({m.property} · {m.status.replace(/_/g, ' ')}, {m.priority})
                      </Text>
                      <Text>
                        {m.cost > 0
                          ? `${m.cost.toLocaleString('en-US')} ${m.currency}`
                          : 'No cost recorded'}
                      </Text>
                    </View>
                  ))}
                  <View style={styles.subtotalRow}>
                    <Text>Subtotal ({group.currency})</Text>
                    <Text>
                      {subtotal.toLocaleString('en-US')} {group.currency}
                    </Text>
                  </View>
                </View>
              )
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents on File</Text>
          <Text>
            {documentCount} {documentCount === 1 ? 'document' : 'documents'} securely on file.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw · +250 788 211 515</Text>
        </View>
      </Page>
    </Document>
  )
}
