// Inventory Handler Module - AI product scanning and inventory management

const inventory = new Map();

async function scanProduct(phone, analysis, sendMessage) {
    if (!inventory.has(phone)) {
        inventory.set(phone, []);
    }
    
    const product = {
        id: Date.now(),
        name: analysis.items[0].name,
        price: analysis.suggestedPrice,
        quantity: analysis.quantity,
        category: analysis.items[0].category,
        confidence: analysis.items[0].confidence,
        scannedAt: new Date()
    };
    
    inventory.get(phone).push(product);
    
    await sendMessage(phone, `PRODUCT SAVED TO INVENTORY\n\nName: ${product.name}\nPrice: NGN${product.price.toLocaleString()}\nQuantity: ${product.quantity}\nCategory: ${product.category}\n\nTotal items in inventory: ${inventory.get(phone).length}`);
    
    return product;
}

async function getInventory(phone, sendMessage) {
    const userInventory = inventory.get(phone) || [];
    
    if (userInventory.length === 0) {
        await sendMessage(phone, "YOUR INVENTORY IS EMPTY\n\nSend a photo of a product to scan it with AI and add to your inventory.");
        return;
    }
    
    let message = `[MY INVENTORY]\n\n`;
    let totalValue = 0;
    
    userInventory.slice(0, 10).forEach((item, idx) => {
        const itemValue = item.price * item.quantity;
        totalValue += itemValue;
        message += `${idx + 1}. ${item.name}\n   Price: NGN${item.price.toLocaleString()}\n   Stock: ${item.quantity}\n   Value: NGN${itemValue.toLocaleString()}\n\n`;
    });
    
    message += `Total Items: ${userInventory.length}\nTotal Inventory Value: NGN${totalValue.toLocaleString()}\n\nSend a photo to add more products.`;
    
    await sendMessage(phone, message);
}

async function deleteInventoryItem(phone, itemId, sendMessage) {
    const userInventory = inventory.get(phone) || [];
    const itemIndex = userInventory.findIndex(item => item.id === parseInt(itemId));
    
    if (itemIndex === -1) {
        await sendMessage(phone, "Item not found. Send 'INVENTORY' to see your items.");
        return false;
    }
    
    const removed = userInventory.splice(itemIndex, 1)[0];
    inventory.set(phone, userInventory);
    
    await sendMessage(phone, `ITEM REMOVED\n\n${removed.name} has been removed from your inventory.`);
    return true;
}

module.exports = { scanProduct, getInventory, deleteInventoryItem };