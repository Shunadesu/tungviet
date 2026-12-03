import * as XLSX from 'xlsx';
import fs from 'fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Estimate from '../models/Estimate.js';

dotenv.config();

// SheetJS 0.20.3 (bản vá CVE-2023-30533 + CVE-2024-22363) không tự gắn
// binding `fs` trong bản ESM ⇒ `XLSX.readFile` / `XLSX.writeFile` sẽ ném
// "cannot save file" / "cannot open file" nếu không gọi `set_fs`.
XLSX.set_fs(fs);

const COLUMN_MAPPING = {
  'STT': 'stt',
  'Nhóm': 'group',
  'Nội dung': 'feature',
  'Nội dung (EN)': 'featureEn',
  'Phạm vi công việc': 'description',
  'Độ phức tạp': 'complexity',
  'Đơn giá': 'hourlyRate',
  'Thành tiền': 'totalCost',
  'Ghi chú': 'notes',
  'Sản phẩm': 'product',
};

function parseValue(key, value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const numKeys = ['stt', 'hourlyRate', 'totalCost'];
  if (numKeys.includes(key)) {
    if (typeof value === 'number') return value;
    const parsed = parseFloat(String(value).replace(/[^\d.-]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }

  return String(value).trim();
}

function transformRow(row, headers) {
  const transformed = {};

  headers.forEach((header, index) => {
    const fieldName = COLUMN_MAPPING[header];
    if (fieldName && row[index] !== undefined) {
      transformed[fieldName] = parseValue(fieldName, row[index]);
    }
  });

  return {
    stt: transformed.stt ?? 0,
    group: transformed.group || 'Phát triển website',
    feature: transformed.feature || '',
    featureEn: transformed.featureEn || '',
    description: transformed.description || '',
    complexity: ['Low', 'Medium', 'High'].includes(transformed.complexity)
      ? transformed.complexity : 'Medium',
    hourlyRate: transformed.hourlyRate ?? 0,
    totalCost: transformed.totalCost ?? 0,
    notes: transformed.notes || '',
    product: transformed.product || '',
  };
}

async function importEstimate(filePath) {
  try {
    console.log(`Reading file: ${filePath}`);
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    if (data.length < 2) {
      console.log('No data found in file');
      return;
    }

    const headers = data[0].map(h => String(h).trim());
    const rows = data.slice(1).filter(row => row.some(cell => cell !== undefined && cell !== null && cell !== ''));

    console.log(`Found ${rows.length} rows to import`);

    const estimates = rows.map(row => transformRow(row, headers));

    const validEstimates = estimates.filter(e => e.feature && e.feature.trim() !== '');

    if (validEstimates.length === 0) {
      console.log('No valid estimates found (missing feature names)');
      return;
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Estimate.deleteMany({});
    console.log('Cleared existing estimates');

    const saved = await Estimate.insertMany(validEstimates);
    console.log(`Successfully imported ${saved.length} estimates`);

    const summary = {
      totalItems: saved.length,
      totalCost: saved.reduce((sum, e) => sum + (e.totalCost || 0), 0),
    };

    console.log('\n--- Summary ---');
    console.log(`Total Items: ${summary.totalItems}`);
    console.log(`Total Cost: ${summary.totalCost.toLocaleString('vi-VN')} VND`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');

  } catch (error) {
    console.error('Error importing estimates:', error.message);
    process.exit(1);
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Usage: node importEstimate.js <path-to-excel-file>');
  console.log('Example: node importEstimate.js ./data/bao-gia.xlsx');
  process.exit(1);
}

importEstimate(args[0]);