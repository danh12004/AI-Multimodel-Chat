/**
 * Đọc File thành chuỗi Base64 (data URL)
 * @param {File} file - Đối tượng File từ input
 * @returns {Promise<string>} Chuỗi Base64
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error("File is required."));
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};
