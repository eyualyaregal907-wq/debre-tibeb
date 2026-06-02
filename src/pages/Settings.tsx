import { PageHeader, Card, Button } from '@/components/ui'
import { CheckCircleIcon } from '@/components/icons'
import { usePrayerRule, useSettings } from '@/lib/useData'
import { PRAYERS, TIME_LABEL } from '@/lib/prayers'
import { STORE_KEYS } from '@/lib/storage'

export function Settings() {
  const [settings, setSettings] = useSettings()
  const [rule, setRule] = usePrayerRule()

  const ruleCount = Object.values(rule).filter(Boolean).length

  function exportData() {
    const data: Record<string, unknown> = {}
    for (const key of Object.values(STORE_KEYS)) {
      const raw = localStorage.getItem(`qurban:${key}`)
      if (raw) data[key] = JSON.parse(raw)
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `qurban-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function resetAll() {
    if (!confirm('This will permanently delete all your data on this device. Continue?')) return
    for (const key of Object.values(STORE_KEYS)) {
      localStorage.removeItem(`qurban:${key}`)
    }
    location.reload()
  }

  return (
    <div className="animate-fade-in-up space-y-5">
      <PageHeader title="Settings" subtitle="Personalize your rule and preparation." />

      <Card>
        <h3 className="mb-3 font-serif text-lg font-bold text-qred-700">Profile</h3>
        <label className="mb-3 block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">Your name (Christian name)</span>
          <input
            type="text"
            value={settings.name}
            onChange={(e) => setSettings((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Gebre Mariam"
            className="w-full rounded-lg border border-cream-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink-soft">
            Fasting window before communion (days)
          </span>
          <input
            type="number"
            min={1}
            max={60}
            value={settings.fastWindowDays}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, fastWindowDays: Number(e.target.value) || 1 }))
            }
            className="w-32 rounded-lg border border-cream-300 px-3 py-2"
          />
          <span className="mt-1 block text-xs text-ink-soft">
            Used to compute fasting adherence on your dashboard.
          </span>
        </label>
      </Card>

      <Card>
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-qred-700">Prayer rule</h3>
          <span className="text-xs font-semibold text-ink-soft">{ruleCount} selected</span>
        </div>
        <p className="mb-3 text-sm text-ink-soft">
          Choose the prayers that make up your personal daily rule (ስርዓተ ጸሎት).
        </p>
        <ul className="space-y-2">
          {PRAYERS.map((p) => {
            const on = !!rule[p.id]
            return (
              <li key={p.id}>
                <button
                  onClick={() => setRule((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    on ? 'border-gold-300 bg-gold-50' : 'border-cream-200 hover:bg-cream-100'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      on ? 'border-gold-500 bg-gold-400 text-qred-800' : 'border-cream-300 text-transparent'
                    }`}
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{p.title}</p>
                    {p.amharic && <p className="font-serif text-xs text-gold-700">{p.amharic}</p>}
                    <p className="mt-0.5 text-xs text-ink-soft">{p.description}</p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-ink-soft">{TIME_LABEL[p.time]}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card>
        <h3 className="mb-2 font-serif text-lg font-bold text-qred-700">Your data</h3>
        <p className="mb-4 text-sm text-ink-soft">
          Everything you record stays private on this device (browser storage). Export a backup or
          start fresh.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={exportData}>
            Export backup
          </Button>
          <Button variant="ghost" onClick={resetAll} className="!text-qred-700">
            Reset all data
          </Button>
        </div>
      </Card>

      <p className="px-2 pb-4 text-center text-xs text-ink-soft">
        Qurban — a humble aid to preparation. Always follow the guidance of your father confessor
        and parish for the precise observance of fasts and the Holy Mysteries.
      </p>
    </div>
  )
}
