import { ArrowDown, ArrowUp, ChevronRight, Download, Plus, Smartphone, Sparkles, Upload, Volume2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { DishEditor } from '../components/DishEditor'
import { ConfirmDialog } from '../components/Modal'
import { Toggle } from '../components/Toggle'
import { displayDishName } from '../constants'
import { createBackup, parseBackup } from '../backup'
import { backupFilename, exportBackupFile } from '../fileTransfer'
import type { AppSettings, AppState, Dish } from '../types'

interface SettingsScreenProps {
  state: AppState
  onSaveDish: (dish: Dish) => void
  onDeleteDish: (id: string) => void
  onMoveDish: (id: string, direction: -1 | 1) => void
  onSettingsChange: (patch: Partial<AppSettings>) => void
  onReplaceState: (state: AppState) => void
  notify: (text: string) => void
  onGoSettings?: never
}

export function SettingsScreen({ state, onSaveDish, onDeleteDish, onMoveDish, onSettingsChange, onReplaceState, notify }: SettingsScreenProps) {
  const { dishes, settings } = state
  const [sortMode, setSortMode] = useState(false)
  const [editor, setEditor] = useState<{ dish: Dish | null } | null>(null)
  const [importCandidate, setImportCandidate] = useState<AppState | null>(null)
  const [exporting, setExporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const activeCount = dishes.filter((dish) => dish.enabled).length

  function saveDish(dish: Dish) {
    const isNew = !dishes.some((item) => item.id === dish.id)
    onSaveDish(dish)
    setEditor(null)
    notify(isNew ? `「${displayDishName(dish)}」已加入菜单` : '菜品已更新')
  }

  function deleteDish(id: string) {
    const target = dishes.find((dish) => dish.id === id)
    onDeleteDish(id)
    setEditor(null)
    notify(target ? `「${target.name}」已从菜单删除` : '菜品已删除')
  }

  async function handleExport() {
    setExporting(true)
    try {
      await exportBackupFile(createBackup(state), backupFilename())
      notify('备份已导出，换设备也能接着吃')
    } catch {
      notify('导出没有成功，再试一次吧')
    } finally {
      setExporting(false)
    }
  }

  async function handleImportFile(file: File | undefined) {
    if (!file) return
    try {
      const raw = await file.text()
      const parsed = parseBackup(raw)
      setImportCandidate(parsed)
    } catch (error) {
      notify(error instanceof Error ? error.message : '备份文件读不出来')
    }
  }

  function confirmImport() {
    if (!importCandidate) return
    onReplaceState(importCandidate)
    notify(`已导入 ${importCandidate.dishes.length} 道菜、${importCandidate.history.length} 条记录`)
    setImportCandidate(null)
  }

  return (
    <div className="screen settings-screen">
      <div className="screen-wide">
        <AppHeader right={<span className="header-pill">数据仅本机</span>} />
        <h1 className="page-title">设置</h1>
        <p className="page-sub">菜单、概率和备份都在这里。</p>

        <div className="settings-columns">
          <div className="settings-col">
            <div className="section-head">
              <span>菜单 · {dishes.length} 道菜 <small>（{activeCount} 道参与）</small></span>
              <button type="button" className="link-button" onClick={() => setSortMode((value) => !value)}>
                {sortMode ? '完成排序' : '管理排序'}
              </button>
            </div>

            <div className="menu-card">
              {dishes.length === 0 ? (
                <div className="menu-empty">菜单空空的，先加一道想吃的吧。</div>
              ) : null}
              {dishes.map((dish, index) => (
                <div
                  key={dish.id}
                  className={`dish-row ${dish.enabled ? '' : 'is-off'} ${sortMode ? 'is-sorting' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setEditor({ dish })}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setEditor({ dish }) } }}
                >
                  <span className="dish-emblem">{dish.image ? <img src={dish.image} alt="" /> : dish.emoji}</span>
                  <span className="dish-main">
                    <strong>{displayDishName(dish)}</strong>
                    <small>{dish.enabled ? (dish.image ? '已上传图片 · 文字优先' : '文字优先 · 未上传图片') : '已暂停 · 不参与抽取'}</small>
                  </span>
                  <span className={`weight-pill ${settings.weightMode ? '' : 'is-muted'}`} title={settings.weightMode ? '权重模式已开启' : '权重模式关闭，暂按等概率'}>
                    {dish.weight}×
                  </span>
                  {sortMode ? (
                    <span className="sort-buttons">
                      <button type="button" className="icon-button tiny" aria-label="上移" disabled={index === 0} onClick={(event) => { event.stopPropagation(); onMoveDish(dish.id, -1) }}><ArrowUp size={14} /></button>
                      <button type="button" className="icon-button tiny" aria-label="下移" disabled={index === dishes.length - 1} onClick={(event) => { event.stopPropagation(); onMoveDish(dish.id, 1) }}><ArrowDown size={14} /></button>
                    </span>
                  ) : (
                    <ChevronRight size={16} className="chev" aria-hidden="true" />
                  )}
                </div>
              ))}
              <button type="button" className="add-dish" onClick={() => setEditor({ dish: null })}>
                <Plus size={17} strokeWidth={2.4} /> 添加菜品
              </button>
            </div>
          </div>

          <div className="settings-col">
            <div className="section-head">
              <span>随机规则</span>
              <span className="section-hint">概率开关</span>
            </div>
            <div className="rule-card">
              <div className="rule-row">
                <span className="rule-icon orange"><Sparkles size={18} /></span>
                <div className="rule-copy">
                  <strong>权重模式</strong>
                  <span>开启按 1× / 2× / 3× 抽取；关闭则全部等概率</span>
                </div>
                <Toggle checked={settings.weightMode} onChange={(checked) => onSettingsChange({ weightMode: checked })} label="权重模式" />
              </div>
              <div className="rule-row">
                <div className="rule-copy">
                  <strong>避免连续重复</strong>
                  <span>上一盒的菜，下一盒不会立刻再出现</span>
                </div>
                <Toggle checked={settings.avoidRepeat} onChange={(checked) => onSettingsChange({ avoidRepeat: checked })} label="避免连续重复" />
              </div>
              <div className="rule-row">
                <div className="rule-copy">
                  <strong>最近 3 盒降权</strong>
                  <span>刚吃过的菜暂时少出现，换换口味</span>
                </div>
                <Toggle checked={settings.recentDownweight} onChange={(checked) => onSettingsChange({ recentDownweight: checked })} label="最近 3 盒降权" />
              </div>
            </div>

            <div className="section-head">
              <span>体验</span>
              <span className="section-hint">开盒手感</span>
            </div>
            <div className="rule-card">
              <div className="rule-row">
                <span className="rule-icon gold"><Volume2 size={18} /></span>
                <div className="rule-copy">
                  <strong>音效</strong>
                  <span>滚动咔哒声和开出好菜的小旋律</span>
                </div>
                <Toggle checked={settings.sound} onChange={(checked) => onSettingsChange({ sound: checked })} label="音效" />
              </div>
              <div className="rule-row">
                <span className="rule-icon gold"><Smartphone size={18} /></span>
                <div className="rule-copy">
                  <strong>振动</strong>
                  <span>手机上开盒时轻轻震一下</span>
                </div>
                <Toggle checked={settings.haptics} onChange={(checked) => onSettingsChange({ haptics: checked })} label="振动" />
              </div>
            </div>

            <div className="section-head">
              <span>数据</span>
              <span className="section-hint">可搬家</span>
            </div>
            <div className="rule-card data-card">
              <button type="button" className="data-row" onClick={() => void handleExport()} disabled={exporting}>
                <span className="rule-icon orange"><Download size={18} /></span>
                <span className="rule-copy">
                  <strong>{exporting ? '正在打包…' : '导出备份'}</strong>
                  <span>菜单、图片、设置、记录打包成一个文件</span>
                </span>
                <ChevronRight size={16} className="chev" aria-hidden="true" />
              </button>
              <button type="button" className="data-row" onClick={() => fileRef.current?.click()}>
                <span className="rule-icon gold"><Upload size={18} /></span>
                <span className="rule-copy">
                  <strong>导入备份</strong>
                  <span>换手机或重装后恢复，会覆盖本机数据</span>
                </span>
                <ChevronRight size={16} className="chev" aria-hidden="true" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(event) => { void handleImportFile(event.target.files?.[0]); event.target.value = '' }}
              />
            </div>

            <p className="footer-note">没有账号 · 没有云同步 · 换设备用文件搬家</p>
          </div>
        </div>
      </div>

      {editor ? (
        <DishEditor
          dish={editor.dish}
          weightMode={settings.weightMode}
          onClose={() => setEditor(null)}
          onSave={saveDish}
          onDelete={deleteDish}
        />
      ) : null}

      {importCandidate ? (
        <ConfirmDialog
          title="导入备份"
          message={`备份里有 ${importCandidate.dishes.length} 道菜、${importCandidate.history.length} 条记录。导入后会覆盖这台设备上的现有数据，确定继续吗？`}
          confirmText="覆盖并导入"
          onConfirm={confirmImport}
          onCancel={() => setImportCandidate(null)}
        />
      ) : null}
    </div>
  )
}
