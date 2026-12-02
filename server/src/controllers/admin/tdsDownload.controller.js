import { tdsDownloadService } from '../../services/tdsDownload.service.js';
import { apiResponse } from '../../utils/apiResponse.js';

export const listTdsDownloads = async (req, res, next) => {
  try {
    const result = await tdsDownloadService.list(req.query);
    return apiResponse.ok(res, result);
  } catch (err) {
    next(err);
  }
};

export const getTdsDownloadDetail = async (req, res, next) => {
  try {
    const result = await tdsDownloadService.getDetail(req.params.id);
    return apiResponse.ok(res, result);
  } catch (err) {
    next(err);
  }
};
