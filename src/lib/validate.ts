import type { CustomerInfo } from '../types/assessment';

/** Kiểm tra thông tin khách. Trả về thông báo lỗi đầu tiên, hoặc null nếu hợp lệ. */
export function validateCustomer(c: CustomerInfo): string | null {
  if (!c.fullName.trim() || c.fullName.trim().length < 2) return 'Vui lòng nhập họ và tên.';
  const phone = c.phone.replace(/[\s.\-]/g, '');
  if (!/^(\+?84|0)\d{9,10}$/.test(phone)) return 'Số điện thoại chưa đúng (ví dụ: 0912345678).';
  const age = Number(c.age);
  if (!Number.isInteger(age) || age < 5 || age > 110) return 'Vui lòng nhập tuổi hợp lệ.';
  if (!['Nam', 'Nữ', 'Khác'].includes(c.gender)) return 'Vui lòng chọn giới tính.';
  if (!c.mainConcern.trim()) return 'Vui lòng chia sẻ vấn đề bạn đang quan tâm nhất.';
  if (c.mainConcern.length > 1000) return 'Phần chia sẻ quá dài (tối đa 1000 ký tự).';
  return null;
}
