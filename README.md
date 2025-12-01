# DynamoDB 連線測試工具

這是一個簡單的網頁應用程式，用於測試 DynamoDB 連線。

## 安裝步驟

1. 安裝相依套件：
```bash
npm install
```

## 使用方式

1. 啟動伺服器：
```bash
npm start
```

2. 開啟瀏覽器，前往：
```
http://localhost:3000
```

3. 填寫 DynamoDB 連線資訊：
   - **AWS Region**: 你的 DynamoDB 所在區域（例如：us-east-1）
   - **Access Key ID**: AWS 存取金鑰（選填，可使用預設憑證）
   - **Secret Access Key**: AWS 秘密金鑰（選填，可使用預設憑證）
   - **自訂 Endpoint**: 用於 DynamoDB Local（選填）

4. 點擊「測試連線」按鈕

## 使用 AWS 預設憑證

如果你已經設定 AWS CLI 或使用 IAM Role，可以留空 Access Key 欄位，系統會自動使用預設憑證。

## 測試 DynamoDB Local

如果你在本地運行 DynamoDB Local，請在「自訂 Endpoint」欄位填入：
```
http://localhost:8000
```

## 注意事項

- 請確保你的 AWS 憑證有 `dynamodb:ListTables` 權限
- 不要在生產環境中暴露你的 AWS 憑證
- 建議使用環境變數或 AWS IAM Role 來管理憑證
