import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, FileText, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { parseExcelFile, parsePdfFile, parseImageFileLocal, parseImageFileGemini } from '../utils/parsers';
import { type Transaction, CATEGORIES, PAYMENT_METHODS } from '../types';

interface FileUploaderProps {
  apiKey: string;
  onTransactionsAdded: (newTransactions: Partial<Transaction>[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ apiKey, onTransactionsAdded }) => {
  const [dragActive, setDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Preview transactions list state
  const [previewList, setPreviewList] = useState<Partial<Transaction>[]>([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setIsLoading(true);
    setErrorMsg('');
    setPreviewList([]);
    
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    try {
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || fileType === 'application/vnd.ms-excel') {
        setProgressMsg('Excel 파일을 읽고 분석하는 중입니다...');
        const parsed = await parseExcelFile(file);
        if (parsed.length === 0) throw new Error('Excel 파일에서 파싱 가능한 데이터 행을 찾을 수 없습니다.');
        setPreviewList(parsed);
        setShowPreviewModal(true);
      } 
      else if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
        setProgressMsg('PDF 문서에서 텍스트를 추출하여 분석하는 중입니다...');
        const parsed = await parsePdfFile(file);
        if (parsed.length === 0) throw new Error('PDF에서 거래내역 패턴을 추출하지 못했습니다.');
        setPreviewList(parsed);
        setShowPreviewModal(true);
      } 
      else if (fileType.startsWith('image/') || fileName.endsWith('.png') || fileName.endsWith('.jpg') || fileName.endsWith('.jpeg')) {
        if (apiKey) {
          setProgressMsg('Gemini AI를 사용해 영수증 이미지를 정밀 분석하는 중입니다...');
          const parsed = await parseImageFileGemini(file, apiKey);
          if (parsed.length === 0) throw new Error('영수증 이미지에서 텍스트 분석에 실패했습니다.');
          setPreviewList(parsed);
        } else {
          setProgressMsg('로컬 OCR(Tesseract)을 실행하여 영수증 내역을 감지하는 중입니다...');
          const parsed = await parseImageFileLocal(file);
          if (parsed.length === 0) {
            throw new Error('영수증에서 날짜 및 금액을 추출하지 못했습니다. 설정 탭에서 Gemini API Key를 등록하시면 훨씬 정확하게 이미지 분석이 가능합니다.');
          }
          setPreviewList(parsed);
        }
        setShowPreviewModal(true);
      } 
      else {
        throw new Error('지원하지 않는 파일 형식입니다. (Excel, PDF, 이미지 파일만 가능합니다)');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || '파일 처리 도중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
      setProgressMsg('');
      if (fileInputRef.current) fileInputRef.current.value = ''; // Reset input
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Handle changes in preview modal table
  const handlePreviewItemChange = (index: number, field: keyof Transaction, value: any) => {
    setPreviewList(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      
      // If type changed, ensure category is updated to match the type's categories
      if (field === 'type') {
        const typeVal = value as 'income' | 'expense';
        updated[index].category = CATEGORIES[typeVal][0];
      }
      return updated;
    });
  };

  const handlePreviewRemoveItem = (index: number) => {
    setPreviewList(prev => prev.filter((_, idx) => idx !== index));
  };

  const submitPreviewTransactions = () => {
    onTransactionsAdded(previewList);
    setShowPreviewModal(false);
    setPreviewList([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Drag & Drop Upload Zone */}
      <div 
        className={`glass-card`} 
        style={{
          padding: '40px',
          border: dragActive ? '2px dashed var(--color-primary)' : '1px dashed var(--color-border)',
          borderRadius: '20px',
          background: dragActive ? 'rgba(168, 85, 247, 0.05)' : 'var(--color-surface)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          textAlign: 'center',
          animation: dragActive ? 'glowPulse 1.5s infinite' : 'none'
        }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          style={{ display: 'none' }} 
          accept="image/*,application/pdf,.xlsx,.xls" 
          onChange={handleFileChange}
        />
        
        <div style={{ background: 'var(--primary-gradient)', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
          <Upload size={32} color="white" />
        </div>

        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>가계부 자료 업로드</h3>
        <p style={{ color: 'var(--color-gray)', fontSize: '0.9rem', maxWidth: '350px', lineHeight: '1.4', marginBottom: '16px' }}>
          영수증 사진, 은행 거래 PDF, 가계부 Excel 파일을 드래그앤드롭 하거나 클릭하여 분석하세요.
        </p>

        {/* File types indicators */}
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-gray)' }}>
            <ImageIcon size={14} color="var(--color-primary)" /> 이미지
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-gray)' }}>
            <FileText size={14} color="var(--color-cyan)" /> PDF
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-gray)' }}>
            <FileSpreadsheet size={14} color="var(--color-green)" /> 엑셀
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderLeft: '5px solid var(--color-primary)' }}>
          <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>자료 분석 중...</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-gray)', marginTop: '2px' }}>{progressMsg}</div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderLeft: '5px solid var(--color-secondary)' }}>
          <AlertCircle size={24} style={{ color: 'var(--color-secondary)' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-secondary)' }}>분석 실패</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-gray)', marginTop: '2px' }}>{errorMsg}</div>
          </div>
        </div>
      )}

      {/* Preview Modal Dialog */}
      {showPreviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '900px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            padding: '24px',
            background: '#0f172a'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle color="var(--color-green)" size={22} />
                  자동 추출된 내역 검토
                </h3>
                <p style={{ color: 'var(--color-gray)', fontSize: '0.85rem', marginTop: '2px' }}>
                  가계부에 추가하기 전에 추출 데이터를 확인하고 수정하세요.
                </p>
              </div>
              <button className="btn btn-secondary" onClick={() => setShowPreviewModal(false)}>취소</button>
            </div>

            {/* Preview Table */}
            <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-border)' }}>
                    <th style={{ padding: '12px' }}>날짜</th>
                    <th style={{ padding: '12px' }}>내역</th>
                    <th style={{ padding: '12px' }}>유형</th>
                    <th style={{ padding: '12px' }}>금액</th>
                    <th style={{ padding: '12px' }}>카테고리</th>
                    <th style={{ padding: '12px' }}>결제수단</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>동작</th>
                  </tr>
                </thead>
                <tbody>
                  {previewList.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', height: '52px' }}>
                      <td style={{ padding: '8px' }}>
                        <input 
                          type="date" 
                          value={item.date || ''} 
                          onChange={(e) => handlePreviewItemChange(idx, 'date', e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '120px' }}
                        />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input 
                          type="text" 
                          value={item.description || ''} 
                          onChange={(e) => handlePreviewItemChange(idx, 'description', e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '100%' }}
                        />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <select 
                          value={item.type || 'expense'} 
                          onChange={(e) => handlePreviewItemChange(idx, 'type', e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '70px' }}
                        >
                          <option value="expense">지출</option>
                          <option value="income">수입</option>
                        </select>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input 
                          type="number" 
                          value={item.amount || 0} 
                          onChange={(e) => handlePreviewItemChange(idx, 'amount', parseFloat(e.target.value) || 0)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '90px' }}
                        />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <select 
                          value={item.category || ''} 
                          onChange={(e) => handlePreviewItemChange(idx, 'category', e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '100px' }}
                        >
                          {CATEGORIES[item.type || 'expense'].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <select 
                          value={item.paymentMethod || PAYMENT_METHODS[0]} 
                          onChange={(e) => handlePreviewItemChange(idx, 'paymentMethod', e.target.value)}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: '100px' }}
                        >
                          {PAYMENT_METHODS.map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px' }}
                          onClick={() => handlePreviewRemoveItem(idx)}
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-secondary" onClick={() => setShowPreviewModal(false)}>취소</button>
              <button 
                className="btn btn-primary" 
                onClick={submitPreviewTransactions}
                disabled={previewList.length === 0}
              >
                가계부에 {previewList.length}건 추가하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
