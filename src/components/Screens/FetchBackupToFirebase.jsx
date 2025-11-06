import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { Alert, Platform } from "react-native";
import { API_CONFIG, UserIDManager } from "../../utils/apiConfig"; // UserIDManager included

// ✅ Generate PDF Backup (user-specific)
const uploadMysqlBackup = async () => {
  try {
    const userId = await UserIDManager.getCurrentUserID();
    console.log("🔍 Current user ID:", userId);

    if (!userId) {
      console.warn("⚠️ User not found. Cannot generate backup.");
      Alert.alert("Error", "User not found. Please login first.");
      return;
    }

    console.log("🔄 Fetching backup data from server...");
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/backup?user_id=${userId}`);
    console.log("📡 Response status:", response.status);

    if (!response.ok) throw new Error(`Failed to fetch backup data (status ${response.status})`);

    const data = await response.json();
    console.log("📦 Backup data received:", data);

    if (data.error) {
      console.error("❌ Server returned error:", data.error);
      Alert.alert("Error", data.error);
      return;
    }

    const { transactions = [], budgets = [] } = data;
    console.log(`💸 Transactions: ${transactions.length}, 📊 Budgets: ${budgets.length}`);

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial; padding: 20px; }
            h1 { color: #004a99; }
            h2 { margin-top: 30px; color: #007bff; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ccc; padding: 8px; font-size: 12px; text-align: left; }
            th { background-color: #f0f0f0; }
          </style>
        </head>
        <body>
          <h1>📊 Budget Breeze Backup</h1>
          <p>User ID: ${userId}</p>
          <p>Generated on: ${new Date().toLocaleString()}</p>

          <h2>💸 Transactions</h2>
          <table>
            <tr>
              <th>#</th>
              <th>ID</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
            </tr>
            ${transactions.map((t, i) =>
      `<tr>
                <td>${i + 1}</td>
                <td>${t.id}</td>
                <td>${t.type || '-'}</td>
                <td>${t.amount}</td>
                <td>${t.category}</td>
                <td>${new Date(t.date).toLocaleDateString()}</td>
              </tr>`
    ).join('')}
          </table>

          <h2>📅 Budgets</h2>
          <table>
            <tr>
              <th>ID</th>
              <th>Category</th>
              <th>Amount</th>
              <th>CreatedAt</th>
            </tr>
            ${budgets.map((b) =>
      `<tr>
                <td>${b.id}</td>
                <td>${b.category}</td>
                <td>${b.amount}</td>
                <td>${new Date(b.created_at).toLocaleDateString()}</td>
              </tr>`
    ).join('')}
          </table>
        </body>
      </html>
    `;

    console.log("🖨 Generating PDF...");
    const { uri } = await Print.printToFileAsync({ html: htmlContent });
    const pdfPath = `${FileSystem.documentDirectory}backup_${userId}_${Date.now()}.pdf`;
    console.log("💾 PDF path:", pdfPath);

    await FileSystem.copyAsync({ from: uri, to: pdfPath });
    console.log("✅ PDF backup saved locally");

    Alert.alert("Backup Created", "PDF backup generated successfully!");

    if (Platform.OS !== "web" && await Sharing.isAvailableAsync()) {
      console.log("🔗 Sharing PDF...");
      await Sharing.shareAsync(pdfPath);
      console.log("✅ PDF shared successfully");
    }
  } catch (error) {
    console.error("❌ Error generating backup PDF:", error);
    Alert.alert("Error", "Failed to generate PDF backup.");
  }
};

// ✅ Restore from backup API (user-specific)
const restoreMysqlBackup = async () => {
  try {
    const userId = await UserIDManager.getCurrentUserID();
    console.log("🔍 Current user ID:", userId);

    if (!userId) {
      console.warn("⚠️ User not found. Cannot restore backup.");
      Alert.alert("Error", "User not found. Please login first.");
      return;
    }

    console.log("🔄 Fetching backup data from server...");
    const backupResponse = await fetch(`${API_CONFIG.BASE_URL}/api/backup?user_id=${userId}`);
    console.log("📡 Backup fetch status:", backupResponse.status);

    if (!backupResponse.ok) throw new Error(`Failed to fetch backup data (status ${backupResponse.status})`);

    const backupData = await backupResponse.json();
    console.log("📦 Backup data to restore:", backupData);

    console.log("🔄 Sending restore request to server...");
    const restoreResponse = await fetch(`${API_CONFIG.BASE_URL}/api/backup/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, data: backupData }),
    });

    console.log("📡 Restore response status:", restoreResponse.status);
    const result = await restoreResponse.json();
    console.log("📋 Restore response data:", result);

    if (restoreResponse.ok) {
      console.log("🎉 Restore successful!");
      Alert.alert("Restore Success", result.message || "Data restored successfully.");
    } else {
      console.warn("⚠️ Restore failed");
      Alert.alert("Restore Failed", result.error || "Failed to restore data.");
    }
  } catch (error) {
    console.error("❌ Restore error:", error);
    Alert.alert("Error", "Something went wrong while restoring the backup.");
  }
};

export { uploadMysqlBackup, restoreMysqlBackup };
