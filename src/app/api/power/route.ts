import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function GET() {
    try {
        // We use ioreg -w0 -rn AppleSmartBattery for most metrics
        // and pmset -g for low power mode
        const [ioregResult, pmsetResult] = await Promise.all([
            execPromise('ioreg -w0 -rn AppleSmartBattery'),
            execPromise('pmset -g'),
        ]);

        const ioreg_out = ioregResult.stdout;
        const pmset_out = pmsetResult.stdout;

        // Parsing logic similar to the Python version but adapted for JS
        const data: any = {
            timestamp: new Date().toISOString(),
        };

        // Power Source
        const ext_conn = ioreg_out.includes('"ExternalConnected" = Yes') || ioreg_out.includes('"AppleRawExternalConnected" = Yes');
        data.powerSource = ext_conn ? 'AC Power' : 'Battery';
        data.isAdapterConnected = ext_conn;

        // Battery Level
        const cur_cap_match = ioreg_out.match(/"CurrentCapacity"\s*=\s*(\d+)/);
        const max_cap_match = ioreg_out.match(/"MaxCapacity"\s*=\s*(\d+)/);
        if (cur_cap_match) data.batteryPercent = parseInt(cur_cap_match[1]);

        // Charging Status
        const is_charging = ioreg_out.includes('"IsCharging" = Yes');
        const fully_charged = ioreg_out.includes('"FullyCharged" = Yes');
        if (fully_charged) data.chargingStatus = 'Fully Charged';
        else if (is_charging) data.chargingStatus = 'Charging';
        else data.chargingStatus = ext_conn ? 'Connected' : 'Discharging';

        // Temperature
        const temp_match = ioreg_out.match(/"Temperature"\s*=\s*(\d+)/);
        if (temp_match) data.temperature = parseFloat(((parseInt(temp_match[1]) / 10) - 273.15).toFixed(1));

        // Voltage & Amperage
        const v_match = ioreg_out.match(/"Voltage"\s*=\s*(\d+)/);
        if (v_match) data.voltage = parseInt(v_match[1]) / 1000;

        const a_match = ioreg_out.match(/"InstantAmperage"\s*=\s*(-?\d+)/) || ioreg_out.match(/"Amperage"\s*=\s*(-?\d+)/);
        if (a_match) {
            let amp = parseInt(a_match[1]);
            if (amp > Math.pow(2, 63)) amp -= Math.pow(2, 64);
            data.amperage = amp;
        }

        data.powerWatts = data.voltage && data.amperage ? parseFloat((data.voltage * Math.abs(data.amperage) / 1000).toFixed(2)) : 0;

        // Health
        const cycle_match = ioreg_out.match(/"CycleCount"\s*=\s*(\d+)/);
        if (cycle_match) data.cycleCount = parseInt(cycle_match[1]);

        const raw_max_match = ioreg_out.match(/"AppleRawMaxCapacity"\s*=\s*(\d+)/);
        const design_cap_match = ioreg_out.match(/"DesignCapacity"\s*=\s*(\d+)/);
        if (raw_max_match && design_cap_match) {
            const rawMax = parseInt(raw_max_match[1]);
            const designCap = parseInt(design_cap_match[1]);
            data.healthPercent = parseFloat(((rawMax / designCap) * 100).toFixed(1));
        }

        // Charger Details
        const ad_match = ioreg_out.match(/"(?:AppleRaw)?AdapterDetails"\s*=\s*\{([^}]+)\}/);
        if (ad_match) {
            const ad_str = ad_match[1];
            const av_match = ad_str.match(/[ ,]"?AdapterVoltage"?[:=](\d+)/);
            const ac_match = ad_str.match(/[ ,]"?Current"?[:=](\d+)/);
            const aw_match = ad_str.match(/[ ,]"?Watts"?[:=](\d+)/);

            if (av_match) data.adapterVoltage = parseInt(av_match[1]) / 1000;
            if (ac_match) data.adapterCurrent = parseInt(ac_match[1]);
            if (aw_match) data.chargerWattage = parseInt(aw_match[1]);
        }

        // Low Power Mode
        data.isLowPowerMode = pmset_out.includes('lowpowermode 1');

        return NextResponse.json(data);
    } catch (error) {
        console.error('Power API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch power data' }, { status: 500 });
    }
}
