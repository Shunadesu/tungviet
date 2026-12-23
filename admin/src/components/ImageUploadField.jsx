import { useEffect, useRef, useState } from 'react';
import { FiImage, FiUpload, FiX, FiLink, FiLoader, FiEye } from 'react-icons/fi';

/**
 * ImageUploadField
 * ────────────────
 * Ô nhập ảnh dùng chung cho admin: xem trước ảnh, kéo–thả, upload có trạng thái
 * chờ, xoá ảnh, mở ảnh gốc và nhập URL bằng tay.
 *
 * Props
 *  - value        : URL ảnh hiện tại
 *  - onChange     : (url) => void          đổi/xoá ảnh
 *  - onUpload     : (file) => Promise      upload file lên server
 *  - uploading    : boolean               đang upload (do trang cha quản lý)
 *  - label        : tiêu đề ô
 *  - hint         : dòng gợi ý nhỏ bên dưới
 *  - compact      : bản gọn (thumbnail nhỏ) cho các khối chỉnh sửa chật
 *  - allowUrl     : cho phép nhập URL tay (mặc định true)
 *  - disabled     : khoá toàn bộ ô
 */
const ImageUploadField = ({
  value = '',
  onChange,
  onUpload,
  uploading = false,
  label = 'Hình ảnh',
  hint,
  compact = false,
  allowUrl = true,
  disabled = false,
  className = '',
}) => {
  const inputRef = useRef(null);
  const [localPreview, setLocalPreview] = useState('');
  const [dragging, setDragging] = useState(false);
  const [broken, setBroken] = useState(false);

  const preview = localPreview || value;
  const showPreview = Boolean(preview) && !broken;

  useEffect(() => {
    setBroken(false);
  }, [value, localPreview]);

  // Dọn object URL nếu component unmount giữa lúc upload.
  useEffect(
    () => () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    },
    [localPreview]
  );

  const handleFiles = async (files) => {
    const file = files?.[0];
    if (!file || !file.type?.startsWith('image/')) return;
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    try {
      await onUpload?.(file);
    } finally {
      URL.revokeObjectURL(objectUrl);
      setLocalPreview('');
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const clear = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    onChange?.('');
    setBroken(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      className="hidden"
      disabled={disabled}
      onChange={(e) => handleFiles(e.target.files)}
    />
  );

  const dragProps = {
    onDragOver: (e) => {
      if (disabled) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e) => {
      if (disabled) return;
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer?.files);
    },
  };

  const urlRow = allowUrl && (
    <div className="mt-2 flex items-center gap-2">
      <div className="relative flex-1">
        <FiLink
          size={12}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="url"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className="input-field pl-7 text-xs"
          placeholder="Hoặc dán URL ảnh"
        />
      </div>
      {value && (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1.5 text-gray-400 hover:text-primary transition-colors"
          title="Mở ảnh trong tab mới"
        >
          <FiEye size={13} />
        </a>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className={className}>
        {label && (
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            {label}
          </label>
        )}
        <div className="flex items-center gap-2" {...dragProps}>
          <div
            className={`relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border ${
              dragging ? 'border-primary ring-2 ring-primary/30' : 'border-gray-200'
            } bg-gray-50`}
          >
            {showPreview ? (
              <img
                src={preview}
                alt=""
                className="w-full h-full object-cover"
                onError={() => setBroken(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <FiImage size={16} />
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white">
                <FiLoader size={14} className="animate-spin" />
              </div>
            )}
            {showPreview && !uploading && (
              <button
                type="button"
                onClick={clear}
                className="absolute inset-0 bg-black/50 text-white opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center"
                title="Xoá ảnh"
              >
                <FiX size={14} />
              </button>
            )}
          </div>
          <label
            className={`btn-secondary text-[10px] flex items-center gap-1 cursor-pointer ${
              disabled || uploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            <FiUpload size={10} />
            {uploading ? 'Đang tải...' : 'Tải ảnh'}
            {fileInput}
          </label>
          {allowUrl && (
            <input
              type="url"
              value={value}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={disabled}
              className="input-field text-[10px] flex-1"
              placeholder="Hoặc URL"
            />
          )}
        </div>
        {hint && <p className="text-[10px] text-gray-400 mt-1">{hint}</p>}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-medium text-gray-700">{label}</label>
        {showPreview && !uploading && (
          <button
            type="button"
            onClick={clear}
            className="text-[10px] text-red-500 hover:text-red-600 inline-flex items-center gap-1 transition-colors"
          >
            <FiX size={11} />
            Xoá ảnh
          </button>
        )}
      </div>

      <div {...dragProps}>
        {showPreview ? (
          <div className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 h-40">
            <img
              src={preview}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setBroken(true)}
            />
            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-gray-800 text-[11px] font-medium cursor-pointer hover:bg-white transition-colors">
                <FiUpload size={12} />
                Đổi ảnh
                {fileInput}
              </label>
              <a
                href={preview}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 text-white text-[11px] font-medium hover:bg-white/30 transition-colors backdrop-blur-sm"
              >
                <FiEye size={12} />
                Xem
              </a>
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/90 text-white text-[11px] font-medium hover:bg-red-500 transition-colors"
              >
                <FiX size={12} />
                Xoá
              </button>
            </div>
            {uploading && (
              <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-1.5 text-white">
                <FiLoader size={20} className="animate-spin" />
                <span className="text-[11px] font-medium">Đang tải ảnh lên...</span>
              </div>
            )}
          </div>
        ) : (
          <label
            className={`flex flex-col items-center justify-center gap-1.5 h-40 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
              dragging
                ? 'border-primary bg-primary-50 text-primary'
                : 'border-gray-300 text-gray-400 hover:border-primary hover:text-primary hover:bg-primary-50/40'
            } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
          >
            {uploading ? (
              <>
                <FiLoader size={22} className="animate-spin" />
                <span className="text-[11px] font-medium">Đang tải ảnh lên...</span>
              </>
            ) : (
              <>
                <FiImage size={24} />
                <span className="text-[11px] font-medium">
                  Kéo thả ảnh vào đây hoặc bấm để chọn
                </span>
                <span className="text-[10px] text-gray-400">
                  PNG, JPG, WEBP, GIF, SVG
                </span>
              </>
            )}
            {fileInput}
          </label>
        )}
      </div>

      {urlRow}
      {hint && <p className="text-[10px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
};

export default ImageUploadField;
