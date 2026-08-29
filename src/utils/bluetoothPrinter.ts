import { Bill, ShopSettings } from '../types';

export interface BluetoothPrintResult {
  success: boolean;
  message: string;
  deviceName?: string;
}

// Generate formatted plain text receipt for printing or preview
export function generateReceiptText(bill: Bill, settings: ShopSettings): string {
  const line = '--------------------------------';
  const dLine = '================================';

  let receipt = '';
  receipt += `${settings.shopName.toUpperCase()}\n`;
  if (settings.address) receipt += `${settings.address}\n`;
  if (settings.phoneNumber) receipt += `Ph: ${settings.phoneNumber}\n`;
  if (settings.gstNumber) receipt += `GST: ${settings.gstNumber}\n`;
  receipt += `${dLine}\n`;
  receipt += `Bill No: #${bill.billNumber}\n`;
  receipt += `Date: ${bill.date}\n`;
  receipt += `Hotel: ${bill.hotelName}\n`;
  receipt += `${line}\n`;
  receipt += `ITEM              KG   RATE  AMT\n`;
  receipt += `${line}\n`;

  bill.items.forEach((item) => {
    const name = item.productName.substring(0, 14).padEnd(14, ' ');
    const kg = item.kg.toFixed(2).padStart(5, ' ');
    const rate = Math.round(item.pricePerKg).toString().padStart(4, ' ');
    const amt = Math.round(item.amount).toString().padStart(6, ' ');
    receipt += `${name} ${kg} ${rate} ${amt}\n`;
  });

  receipt += `${line}\n`;
  receipt += `TOTAL KG:     ${bill.totalKg.toFixed(2)} KG\n`;
  receipt += `GRAND TOTAL:  Rs. ${Math.round(bill.totalAmount).toLocaleString('en-IN')}/-\n`;
  receipt += `${dLine}\n`;

  if (settings.upiId) {
    receipt += `UPI ID: ${settings.upiId}\n`;
  }
  receipt += `Thank you! Visit Again\n\n\n`;

  return receipt;
}

// ESC/POS command generator
export function generateEscPosCommands(bill: Bill, settings: ShopSettings): Uint8Array {
  const encoder = new TextEncoder();
  const bytes: number[] = [];

  // Initialize printer
  bytes.push(0x1b, 0x40);

  // Center align
  bytes.push(0x1b, 0x61, 0x01);

  // Bold & Double height for Shop Name
  bytes.push(0x1b, 0x45, 0x01); // Bold ON
  bytes.push(0x1d, 0x21, 0x11); // Double width & height
  bytes.push(...encoder.encode(`${settings.shopName}\n`));
  bytes.push(0x1d, 0x21, 0x00); // Normal size
  bytes.push(0x1b, 0x45, 0x00); // Bold OFF

  if (settings.address) {
    bytes.push(...encoder.encode(`${settings.address}\n`));
  }
  if (settings.phoneNumber) {
    bytes.push(...encoder.encode(`Ph: ${settings.phoneNumber}\n`));
  }
  if (settings.gstNumber) {
    bytes.push(...encoder.encode(`GST: ${settings.gstNumber}\n`));
  }

  // Left align
  bytes.push(0x1b, 0x61, 0x00);
  bytes.push(...encoder.encode('--------------------------------\n'));
  bytes.push(...encoder.encode(`Bill No : #${bill.billNumber}\n`));
  bytes.push(...encoder.encode(`Date    : ${bill.date}\n`));
  bytes.push(...encoder.encode(`Hotel   : ${bill.hotelName}\n`));
  bytes.push(...encoder.encode('--------------------------------\n'));
  bytes.push(...encoder.encode('ITEM           KG   RATE   AMT\n'));
  bytes.push(...encoder.encode('--------------------------------\n'));

  bill.items.forEach((item) => {
    const name = item.productName.substring(0, 13).padEnd(13, ' ');
    const kg = item.kg.toFixed(2).padStart(5, ' ');
    const rate = Math.round(item.pricePerKg).toString().padStart(4, ' ');
    const amt = Math.round(item.amount).toString().padStart(6, ' ');
    bytes.push(...encoder.encode(`${name} ${kg} ${rate} ${amt}\n`));
  });

  bytes.push(...encoder.encode('--------------------------------\n'));
  bytes.push(0x1b, 0x45, 0x01); // Bold ON
  bytes.push(...encoder.encode(`TOTAL KG     : ${bill.totalKg.toFixed(2)} KG\n`));
  bytes.push(...encoder.encode(`GRAND TOTAL  : Rs. ${Math.round(bill.totalAmount)}/-\n`));
  bytes.push(0x1b, 0x45, 0x00); // Bold OFF
  bytes.push(...encoder.encode('================================\n'));

  // Center align footer
  bytes.push(0x1b, 0x61, 0x01);
  if (settings.upiId) {
    bytes.push(...encoder.encode(`UPI: ${settings.upiId}\n`));
  }
  bytes.push(...encoder.encode('Thank You! Visit Again\n\n\n\n'));

  // Cut paper (GS V 66 0)
  bytes.push(0x1d, 0x56, 0x42, 0x00);

  return new Uint8Array(bytes);
}

// Print via Web Bluetooth if supported
export async function printViaBluetooth(bill: Bill, settings: ShopSettings): Promise<BluetoothPrintResult> {
  const nav = navigator as any;
  if (!nav.bluetooth) {
    return {
      success: false,
      message: 'Bluetooth API is not available on this browser. You can use standard Print option.',
    };
  }

  try {
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb', // standard thermal printer service
        '49535343-fe7d-4ae5-8fa9-9fafd205e455', // ISSC
        '0000e0ff-0000-1000-8000-00805f9b34fb',
        '0000ff00-0000-1000-8000-00805f9b34fb',
      ],
    });

    if (!device.gatt) {
      return {
        success: false,
        message: 'Could not connect to printer GATT server.',
      };
    }

    const server = await device.gatt.connect();
    const services = await server.getPrimaryServices();

    let writeCharacteristic: any = null;

    for (const service of services) {
      try {
        const characteristics = await service.getCharacteristics();
        for (const char of characteristics) {
          if (char.properties.write || char.properties.writeWithoutResponse) {
            writeCharacteristic = char;
            break;
          }
        }
      } catch (e) {
        // continue
      }
      if (writeCharacteristic) break;
    }

    if (!writeCharacteristic) {
      return {
        success: false,
        message: 'Connected to printer, but write characteristic was not found.',
      };
    }

    const data = generateEscPosCommands(bill, settings);
    // Send in chunks of 512 bytes
    const chunkSize = 512;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      if (writeCharacteristic.writeValueWithoutResponse) {
        await writeCharacteristic.writeValueWithoutResponse(chunk);
      } else {
        await writeCharacteristic.writeValue(chunk);
      }
    }

    return {
      success: true,
      message: `Successfully printed to ${device.name || 'Bluetooth Printer'}!`,
      deviceName: device.name || 'Bluetooth Printer',
    };
  } catch (error: any) {
    if (error.name === 'NotFoundError' || error.message?.includes('cancelled')) {
      return {
        success: false,
        message: 'Bluetooth printer selection cancelled.',
      };
    }
    return {
      success: false,
      message: `Bluetooth printing failed: ${error.message || 'Unknown error'}`,
    };
  }
}
