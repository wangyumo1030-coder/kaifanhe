import { Camera, ImagePlus, Minus, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { emojiChoices } from '../constants'
import { compressImageFile } from '../image'
import type { Dish, Weight } from '../types'
import { ConfirmDialog, Modal } from './Modal'
import { Toggle } from './Toggle'

interface DishEditorProps {
  dish: Dish | null
  weightMode: boolean
  onClose: () => void
  onSave: (dish: Dish) => void
  onDelete: (id: string) => void
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `dish-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const weightOptions: Array<{ value: Weight; label: string; hint: string }> = [
  { value: 1, label: '1×', hint: '常见' },
  { value: 2, label: '2×', hint: '加餐' },
  { value: 3, label: '3×', hint: '主推' },
]

export function DishEditor({ dish, weightMode, onClose, onSave, onDelete }: DishEditorProps) {
  const [name, setName] = useState(dish?.name ?? '')
  const [qty, setQty] = useState(dish?.qty ?? 1)
  const [emoji, setEmoji] = useState(dish?.emoji ?? '🍚')
  const [image, setImage] = useState<string | undefined>(dish?.image)
  const [enabled, setEnabled] = useState(dish?.enabled ?? true)
  const [weight, setWeight] = useState<Weight>(dish?.weight ?? 1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  const trimmed = name.trim()
  const previewName = trimmed ? (qty > 1 ? `${trimmed} ×${qty}` : trimmed) : '菜名'

  async function handleFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const compressed = await compressImageFile(file)
      setImage(compressed)
    } catch {
      setError('这张图没读出来，换一张试试')
    } finally {
      setBusy(false)
    }
  }

  function save() {
    if (!trimmed) {
      setError('先给这道菜起个名字')
      return
    }
    onSave({
      id: dish?.id ?? newId(),
      name: trimmed,
      qty,
      emoji,
      image,
      enabled,
      weight,
      createdAt: dish?.createdAt ?? Date.now(),
    })
  }

  return (
    <Modal
      title={dish ? '编辑菜品' : '添加菜品'}
      wide
      onClose={onClose}
      footer={
        <>
          {dish ? (
            <button type="button" className="button ghost danger-text delete-left" onClick={() => setConfirming(true)}>
              <Trash2 size={16} /> 删除
            </button>
          ) : null}
          <span className="foot-spacer" />
          <button type="button" className="button ghost" onClick={onClose}>取消</button>
          <button type="button" className="button primary compact" onClick={save} disabled={busy || !trimmed}>保存</button>
        </>
      }
    >
      <div className="editor-grid">
        <div className="editor-preview">
          <div className={`dish-preview ${image ? 'has-image' : ''}`}>
            {image ? <img src={image} alt="菜品预览" /> : <span>{emoji}</span>}
          </div>
          <strong>{previewName}</strong>
          <small>{image ? '图片 + 文字一起显示' : '无图也能用，文字优先'}</small>
        </div>

        <div className="editor-fields">
          <label className="field">
            <span className="field-label">菜名 <em>必填</em></span>
            <input
              className="text-input"
              value={name}
              maxLength={18}
              placeholder="比如：黄焖鸡米饭"
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </label>

          <div className="field">
            <span className="field-label">份数</span>
            <div className="stepper-row">
              <button type="button" className="step-button" aria-label="减少份数" onClick={() => setQty((value) => Math.max(1, value - 1))}><Minus size={15} /></button>
              <span className="step-value">{qty} 份</span>
              <button type="button" className="step-button" aria-label="增加份数" onClick={() => setQty((value) => Math.min(9, value + 1))}><Plus size={15} /></button>
              {qty > 1 ? <span className="field-hint">显示为「{trimmed || '菜名'} ×{qty}」</span> : null}
            </div>
          </div>

          <div className="field">
            <span className="field-label">小图标</span>
            <div className="emoji-grid">
              {emojiChoices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`emoji-choice ${emoji === choice ? 'is-selected' : ''}`}
                  onClick={() => setEmoji(choice)}
                  aria-label={`选择图标 ${choice}`}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="editor-block">
        <span className="field-label">菜品图片 <em className="muted-em">可选</em></span>
        <div className="image-row">
          <button type="button" className="upload-button" onClick={() => galleryRef.current?.click()} disabled={busy}>
            <ImagePlus size={18} /> {busy ? '处理中…' : '从相册选'}
          </button>
          <button type="button" className="upload-button" onClick={() => cameraRef.current?.click()} disabled={busy}>
            <Camera size={18} /> 拍一张
          </button>
          {image ? <button type="button" className="link-button danger-text" onClick={() => setImage(undefined)}>移除图片</button> : null}
          <input ref={galleryRef} type="file" accept="image/*" hidden onChange={(event) => { void handleFile(event.target.files?.[0]); event.target.value = '' }} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => { void handleFile(event.target.files?.[0]); event.target.value = '' }} />
        </div>
        <p className="field-note">菜名永远会显示，图片只是加分项；图片会自动压缩后存在本机。</p>
      </div>

      <div className="editor-block">
        <div className="rule-row compact-row">
          <div className="rule-copy">
            <strong>参与抽取</strong>
            <span>关掉后这道菜先休息，不会出现在饭盒里</span>
          </div>
          <Toggle checked={enabled} onChange={setEnabled} label="参与抽取" />
        </div>
      </div>

      <div className="editor-block">
        <span className="field-label">出现权重</span>
        <div className="weight-seg">
          {weightOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`weight-option ${weight === option.value ? 'is-selected' : ''}`}
              onClick={() => setWeight(option.value)}
            >
              <strong>{option.label}</strong>
              <span>{option.hint}</span>
            </button>
          ))}
        </div>
        <p className="field-note">{weightMode ? '权重模式已开启，3× 的菜更容易被开出来。' : '权重模式当前关闭，三种档位暂时都按等概率算；可在设置里开启。'}</p>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      {confirming && dish ? (
        <ConfirmDialog
          title="删除菜品"
          message={`确定把「${dish.name}」从菜单里删掉吗？历史记录不会受影响。`}
          confirmText="删除"
          danger
          onConfirm={() => onDelete(dish.id)}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </Modal>
  )
}
