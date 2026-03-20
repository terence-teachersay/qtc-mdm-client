import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { QRCodeComponent } from 'angularx-qrcode';
import { finalize, take } from 'rxjs';
import { DeviceEnrollmentService } from './device-enrollment.service';
import { IosDeviceCommandsService } from './ios-device-commands.service';
import { IosDeviceApiRecord, IosDevicesService } from './ios-devices.service';

interface IosDeviceSummary {
  productName: string;
  deviceName: string;
  udid: string;
  serialNumber: string;
  osVersion: string;
  enrollmentStatus: string;
  pendingCommandCount: string;
  lastSeen: string;
  details: DeviceDetail[];
}

interface DeviceDetail {
  label: string;
  value: string;
}

type EnrollmentOption =
  | 'User Enrollment'
  | 'Device Enrollment'
  | 'Supervise Enrollment'
  | 'Automate Enrollment';

type DeviceCommandOption = 'Device Information';

@Component({
  selector: 'app-devices-section',
  standalone: true,
  imports: [CommonModule, QRCodeComponent],
  templateUrl: './devices-section.component.html',
  styleUrl: './devices-section.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DevicesSectionComponent implements OnInit {
  private readonly deviceEnrollmentService = inject(DeviceEnrollmentService);
  private readonly iosDeviceCommandsService = inject(IosDeviceCommandsService);
  private readonly iosDevicesService = inject(IosDevicesService);

  protected readonly enrollmentOptions: EnrollmentOption[] = [
    'User Enrollment',
    'Device Enrollment',
    'Supervise Enrollment',
    'Automate Enrollment'
  ];
  protected readonly deviceCommandOptions: DeviceCommandOption[] = ['Device Information'];
  protected readonly devices = signal<IosDeviceSummary[]>([]);
  protected readonly devicesLoading = signal(false);
  protected readonly devicesLoadError = signal<string | null>(null);
  protected readonly selectedDeviceKeys = signal<string[]>([]);
  protected readonly deviceDetailsModalOpen = signal(false);
  protected readonly activeDevice = signal<IosDeviceSummary | null>(null);
  protected readonly enrollmentMenuOpen = signal(false);
  protected readonly commandsMenuOpen = signal(false);
  protected readonly enrollmentNotice = signal<string | null>(null);
  protected readonly commandConfirmModalOpen = signal(false);
  protected readonly pendingCommand = signal<DeviceCommandOption | null>(null);
  protected readonly commandActionLoading = signal(false);
  protected readonly commandActionError = signal<string | null>(null);
  protected readonly enrollmentModalOpen = signal(false);
  protected readonly deviceEnrollmentLoading = signal(false);
  protected readonly deviceEnrollmentError = signal<string | null>(null);
  protected readonly deviceEnrollmentUrl = signal<string | null>(null);
  protected readonly deviceEnrollmentExpiresAt = signal<string | null>(null);

  ngOnInit(): void {
    this.refreshDevices();
  }

  protected refreshDevices(): void {
    this.devicesLoadError.set(null);
    this.devicesLoading.set(true);

    this.iosDevicesService
      .find()
      .pipe(
        take(1),
        finalize(() => this.devicesLoading.set(false))
      )
      .subscribe({
        next: records => {
          this.devices.set(records.map(record => this.mapDeviceRecord(record)));
          this.selectedDeviceKeys.set([]);
        },
        error: () => {
          this.devices.set([]);
          this.selectedDeviceKeys.set([]);
          this.devicesLoadError.set('Unable to load device inventory right now.');
        }
      });
  }

  protected trackDeviceById(index: number, device: IosDeviceSummary): string | number {
    return device?.serialNumber !== '-' ? device.serialNumber : index;
  }

  protected isDeviceSelected(device: IosDeviceSummary): boolean {
    return this.selectedDeviceKeys().includes(this.getDeviceSelectionKey(device));
  }

  protected toggleDeviceSelection(device: IosDeviceSummary, checked: boolean): void {
    const selectionKey = this.getDeviceSelectionKey(device);

    this.selectedDeviceKeys.update(keys => {
      if (checked) {
        return keys.includes(selectionKey) ? keys : [...keys, selectionKey];
      }

      return keys.filter(key => key !== selectionKey);
    });
  }

  protected toggleEnrollmentMenu(): void {
    this.enrollmentMenuOpen.update(isOpen => !isOpen);
    this.commandsMenuOpen.set(false);
  }

  protected toggleCommandsMenu(): void {
    this.commandsMenuOpen.update(isOpen => !isOpen);
    this.enrollmentMenuOpen.set(false);
  }

  protected chooseEnrollmentOption(option: EnrollmentOption): void {
    this.enrollmentMenuOpen.set(false);

    if (option === 'Device Enrollment') {
      this.enrollmentNotice.set(null);
      this.openDeviceEnrollmentModal();
      return;
    }

    this.enrollmentModalOpen.set(false);
    this.enrollmentNotice.set(`${option} is still under construction.`);
  }

  protected closeEnrollmentModal(): void {
    this.enrollmentModalOpen.set(false);
  }

  protected refreshDeviceEnrollment(): void {
    this.openDeviceEnrollmentModal();
  }

  protected openDeviceDetails(device: IosDeviceSummary): void {
    this.activeDevice.set(device);
    this.deviceDetailsModalOpen.set(true);
  }

  protected closeDeviceDetailsModal(): void {
    this.deviceDetailsModalOpen.set(false);
    this.activeDevice.set(null);
  }

  protected hasDeviceName(device: IosDeviceSummary): boolean {
    return !!device.deviceName && device.deviceName !== '-';
  }

  protected chooseDeviceCommand(option: DeviceCommandOption): void {
    this.commandsMenuOpen.set(false);
    this.commandActionError.set(null);
    const selectedCount = this.selectedDeviceKeys().length;

    if (selectedCount === 0) {
      this.enrollmentNotice.set('No device selected.');
      return;
    }

    this.pendingCommand.set(option);
    this.commandConfirmModalOpen.set(true);
  }

  protected closeCommandConfirmModal(): void {
    if (this.commandActionLoading()) {
      return;
    }

    this.commandConfirmModalOpen.set(false);
    this.pendingCommand.set(null);
    this.commandActionError.set(null);
  }

  protected confirmDeviceCommand(): void {
    const command = this.pendingCommand();
    const selectedDevices = this.getSelectedDevices();

    if (!command || selectedDevices.length === 0) {
      return;
    }

    if (command === 'Device Information') {
      const udids = selectedDevices
        .map(device => device.udid)
        .filter(udid => udid && udid !== '-');

      if (udids.length === 0) {
        this.commandActionError.set('Selected devices do not have valid UDIDs.');
        return;
      }

      this.commandActionError.set(null);
      this.commandActionLoading.set(true);

      this.iosDeviceCommandsService
        .sendDeviceInformation(udids)
        .pipe(
          take(1),
          finalize(() => this.commandActionLoading.set(false))
        )
        .subscribe({
          next: () => {
            this.commandConfirmModalOpen.set(false);
            this.pendingCommand.set(null);
            this.enrollmentNotice.set(`Device Information command sent to ${udids.length} device${udids.length === 1 ? '' : 's'}.`);
          },
          error: () => {
            this.commandActionError.set('Unable to send the Device Information command right now.');
          }
        });
    }
  }

  private openDeviceEnrollmentModal(): void {
    this.enrollmentModalOpen.set(true);
    this.deviceEnrollmentError.set(null);
    this.deviceEnrollmentLoading.set(true);
    this.deviceEnrollmentUrl.set(null);
    this.deviceEnrollmentExpiresAt.set(null);

    this.deviceEnrollmentService
      .getDeviceEnrollment()
      .pipe(
        take(1),
        finalize(() => this.deviceEnrollmentLoading.set(false))
      )
      .subscribe({
        next: response => {
          this.deviceEnrollmentUrl.set(response.enrollmentUrl);
          this.deviceEnrollmentExpiresAt.set(response.expiresAt);
        },
        error: () => {
          this.deviceEnrollmentError.set('Unable to load device enrollment details right now.');
        }
      });
  }

  private mapDeviceRecord(record: IosDeviceApiRecord): IosDeviceSummary {
    const details = this.buildDeviceDetails(record);

    return {
      productName: this.displayValue(record['ProductName'] ?? record['productName']),
      deviceName: this.displayValue(record['DeviceName'] ?? record['deviceName']),
      udid: this.displayValue(record['UDID'] ?? record.udid ?? record['device_udid']),
      serialNumber: this.displayValue(record['SerialNumber'] ?? record['serialNumber']),
      osVersion: this.displayValue(record['OSVersion'] ?? record.osVersion ?? record['os_version']),
      enrollmentStatus: this.displayValue(record['enrollmentStatus'] ?? record['status'] ?? record['device_status']),
      pendingCommandCount: this.displayValue(record['pendingCommandCount'] ?? record['queuedCommandCount'] ?? record['notNowCommandCount']),
      lastSeen: this.displayValue(record['lastSeen'] ?? record['last_seen'] ?? record['updatedAt'] ?? record['updated_at']),
      details
    };
  }

  private displayValue(value: unknown): string {
    if (value === null || value === undefined || value === '') {
      return '-';
    }

    return String(value);
  }

  private getDeviceSelectionKey(device: IosDeviceSummary): string {
    if (device.serialNumber !== '-') {
      return `serial:${device.serialNumber}`;
    }

    if (device.udid !== '-') {
      return `udid:${device.udid}`;
    }

    return `device:${device.deviceName}:${device.lastSeen}`;
  }

  private getSelectedDevices(): IosDeviceSummary[] {
    const selectedKeys = new Set(this.selectedDeviceKeys());
    return this.devices().filter(device => selectedKeys.has(this.getDeviceSelectionKey(device)));
  }

  private buildDeviceDetails(record: IosDeviceApiRecord): DeviceDetail[] {
    const preferredFields: Array<[string, unknown]> = [
      ['Device Name', record['DeviceName'] ?? record['deviceName']],
      ['Product Name', record['ProductName'] ?? record['productName']],
      ['UDID', record['UDID'] ?? record.udid ?? record['device_udid']],
      ['Serial Number', record['SerialNumber'] ?? record['serialNumber']],
      ['Model', record['Model'] ?? record.model ?? record['deviceModel']],
      ['OS Version', record['OSVersion'] ?? record.osVersion ?? record['os_version']],
      ['Enrollment Status', record['enrollmentStatus'] ?? record['status'] ?? record['device_status']],
      ['Last Seen', record['lastSeen'] ?? record['last_seen'] ?? record['updatedAt'] ?? record['updated_at']],
      ['Device ID', record['deviceId'] ?? record['device_id'] ?? record.id],
      ['Topic', record['Topic'] ?? record['topic']],
      ['Token', record['Token'] ?? record['token']],
      ['Push Magic', record['PushMagic'] ?? record['pushMagic']],
      ['Unlock Token', record['UnlockToken'] ?? record['unlockToken']],
      ['Message Type', record['MessageType'] ?? record['messageType']],
      ['Group ID', record['groupId'] ?? record['group_id']],
      ['Queued Command Count', record['queuedCommandCount']],
      ['Pending Command Count', record['pendingCommandCount']],
      ['Not Now Command Count', record['notNowCommandCount']],
      ['Awaiting Configuration', record['AwaitingConfiguration'] ?? record['awaitingConfiguration']],
      ['Available Device Capacity', record['AvailableDeviceCapacity'] ?? record['availableDeviceCapacity']],
      ['Battery Level', record['BatteryLevel'] ?? record['batteryLevel']],
      ['Storage Capacity', record['StorageCapacity'] ?? record['storageCapacity']]
    ];

    const details = preferredFields
      .map(([label, value]) => ({ label, value: this.displayValue(value) }))
      .filter(detail => detail.value !== '-');

    for (const [key, value] of Object.entries(record)) {
      if (preferredFields.some(([_, candidate]) => candidate === value)) {
        continue;
      }

      const formattedValue = this.displayValue(value);

      if (formattedValue === '-') {
        continue;
      }

      details.push({
        label: this.formatDetailLabel(key),
        value: formattedValue
      });
    }

    return details;
  }

  private formatDetailLabel(key: string): string {
    return key
      .replace(/_/g, ' ')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/\b\w/g, char => char.toUpperCase());
  }
}
