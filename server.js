const express = require('express');
const cors = require('cors');
const { 
    DynamoDBClient, 
    ListTablesCommand,
    DescribeTableCommand,
    CreateTableCommand,
    DeleteTableCommand,
    PutItemCommand,
    GetItemCommand,
    UpdateItemCommand,
    DeleteItemCommand,
    ScanCommand
} = require('@aws-sdk/client-dynamodb');
const { marshall, unmarshall } = require('@aws-sdk/util-dynamodb');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

function createClient(config) {
    const clientConfig = {
        region: config.region || 'us-east-1',
        credentials: config.accessKeyId && config.secretAccessKey ? {
            accessKeyId: config.accessKeyId,
            secretAccessKey: config.secretAccessKey
        } : undefined
    };

    if (config.endpoint) {
        clientConfig.endpoint = config.endpoint;
    }

    return new DynamoDBClient(clientConfig);
}

// 測試連線
app.post('/test-connection', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new ListTablesCommand({});
        const response = await client.send(command);

        res.json({
            success: true,
            message: '連線成功！',
            tables: response.TableNames,
            tableCount: response.TableNames.length
        });
    } catch (error) {
        console.error('連線錯誤:', error);
        res.status(500).json({
            success: false,
            message: '連線失敗',
            error: error.message
        });
    }
});

// 列出所有資料表
app.post('/list-tables', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new ListTablesCommand({});
        const response = await client.send(command);

        res.json({
            success: true,
            tables: response.TableNames,
            tableCount: response.TableNames.length
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '操作失敗',
            error: error.message
        });
    }
});

// 查詢資料表詳細資訊
app.post('/describe-table', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new DescribeTableCommand({
            TableName: req.body.tableName
        });
        const response = await client.send(command);

        res.json({
            success: true,
            table: response.Table
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '查詢失敗',
            error: error.message
        });
    }
});

// 新增資料
app.post('/put-item', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new PutItemCommand({
            TableName: req.body.tableName,
            Item: marshall(req.body.item)
        });
        await client.send(command);

        res.json({
            success: true,
            message: '資料新增成功'
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '新增失敗',
            error: error.message
        });
    }
});

// 讀取資料
app.post('/get-item', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new GetItemCommand({
            TableName: req.body.tableName,
            Key: marshall(req.body.key)
        });
        const response = await client.send(command);

        res.json({
            success: true,
            item: response.Item ? unmarshall(response.Item) : null
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '讀取失敗',
            error: error.message
        });
    }
});

// 更新資料
app.post('/update-item', async (req, res) => {
    try {
        const client = createClient(req.body);
        const params = {
            TableName: req.body.tableName,
            Key: marshall(req.body.key),
            UpdateExpression: req.body.updateExpression,
            ExpressionAttributeValues: marshall(req.body.values)
        };

        if (req.body.names) {
            params.ExpressionAttributeNames = req.body.names;
        }

        const command = new UpdateItemCommand(params);
        await client.send(command);

        res.json({
            success: true,
            message: '資料更新成功'
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '更新失敗',
            error: error.message
        });
    }
});

// 刪除資料
app.post('/delete-item', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new DeleteItemCommand({
            TableName: req.body.tableName,
            Key: marshall(req.body.key)
        });
        await client.send(command);

        res.json({
            success: true,
            message: '資料刪除成功'
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '刪除失敗',
            error: error.message
        });
    }
});

// 掃描資料表
app.post('/scan-table', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new ScanCommand({
            TableName: req.body.tableName,
            Limit: req.body.limit || 100
        });
        const response = await client.send(command);

        res.json({
            success: true,
            items: response.Items.map(item => unmarshall(item)),
            count: response.Count
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '掃描失敗',
            error: error.message
        });
    }
});

// 建立資料表
app.post('/create-table', async (req, res) => {
    try {
        const client = createClient(req.body);
        const { tableName, partitionKey, sortKey, billingMode, readCapacity, writeCapacity } = req.body;

        const keySchema = [
            {
                AttributeName: partitionKey.name,
                KeyType: 'HASH'
            }
        ];

        const attributeDefinitions = [
            {
                AttributeName: partitionKey.name,
                AttributeType: partitionKey.type
            }
        ];

        if (sortKey) {
            keySchema.push({
                AttributeName: sortKey.name,
                KeyType: 'RANGE'
            });
            attributeDefinitions.push({
                AttributeName: sortKey.name,
                AttributeType: sortKey.type
            });
        }

        const params = {
            TableName: tableName,
            KeySchema: keySchema,
            AttributeDefinitions: attributeDefinitions,
            BillingMode: billingMode || 'PAY_PER_REQUEST'
        };

        if (billingMode === 'PROVISIONED') {
            params.ProvisionedThroughput = {
                ReadCapacityUnits: readCapacity || 5,
                WriteCapacityUnits: writeCapacity || 5
            };
        }

        const command = new CreateTableCommand(params);
        const response = await client.send(command);

        res.json({
            success: true,
            message: '資料表建立成功',
            status: response.TableDescription.TableStatus
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '建立失敗',
            error: error.message
        });
    }
});

// 刪除資料表
app.post('/delete-table', async (req, res) => {
    try {
        const client = createClient(req.body);
        const command = new DeleteTableCommand({
            TableName: req.body.tableName
        });
        await client.send(command);

        res.json({
            success: true,
            message: '資料表刪除成功'
        });
    } catch (error) {
        console.error('錯誤:', error);
        res.status(500).json({
            success: false,
            message: '刪除失敗',
            error: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`伺服器運行在 http://localhost:${PORT}`);
});
