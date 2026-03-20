import { ChangeDetectionStrategy, Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApnsCertService, CertSummary } from './apns-cert.service';
import { finalize, take } from 'rxjs';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'filterDefined', standalone: true })
export class FilterDefinedPipe implements PipeTransform {
  transform(arr: any[]): any[] {
    return Array.isArray(arr) ? arr.filter(item => item && item.id !== undefined) : [];
  }
}

@Component({
  selector: 'app-apns-section',
  templateUrl: './apns-section.component.html',
  styleUrl: './apns-section.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FilterDefinedPipe]
})
export class ApnsSectionComponent implements OnInit {
  private readonly apnsCertService = inject(ApnsCertService);

  protected readonly certs = signal<CertSummary[]>([]);
  protected readonly certLoadError = signal<string | null>(null);
  protected readonly certsLoading = signal(false);
  protected readonly csrLoading = signal(false);
  protected readonly csrError = signal<string | null>(null);
  protected readonly uploadingCert = signal(false);
  protected readonly uploadCertError = signal<string | null>(null);
  protected readonly uploadCertSuccess = signal<string | null>(null);

  ngOnInit(): void {
    this.loadApnsCerts();
  }

  protected loadApnsCerts(): void {
    this.certLoadError.set(null);
    this.certsLoading.set(true);
    this.apnsCertService
      .find()
      .pipe(
        take(1),
        finalize(() => this.certsLoading.set(false))
      )
      .subscribe({
        next: certs => this.certs.set(certs),
        error: () => {
          this.certs.set([]);
          this.certLoadError.set('Unable to load APNs certificate information.');
        }
      });
  }

  protected downloadApnsCsr(): void {
    this.csrError.set(null);
    this.csrLoading.set(true);
    this.apnsCertService
      .getCsrFile()
      .pipe(
        take(1),
        finalize(() => this.csrLoading.set(false))
      )
      .subscribe({
        next: response => {
          const blob = response.body;
          if (!blob) {
            this.csrError.set('No CSR file was returned by the server.');
            return;
          }
          const fileName = this.extractFileName(response.headers.get('content-disposition'));
          this.saveBlob(blob, fileName);
        },
        error: () => this.csrError.set('Unable to get APNs CSR file.')
      });
  }

  protected onCertFileSelected(files: FileList | null): void {
    this.uploadCertError.set(null);
    this.uploadCertSuccess.set(null);
    if (!files || files.length === 0) return;
    const file = files[0];
    this.uploadingCert.set(true);
    this.apnsCertService.uploadCert(file)
      .pipe(
        take(1),
        finalize(() => this.uploadingCert.set(false))
      )
      .subscribe({
        next: () => {
          this.uploadCertSuccess.set('Certificate uploaded successfully.');
          this.loadApnsCerts();
        },
        error: () => {
          this.uploadCertError.set('Failed to upload certificate.');
        }
      });
  }

  protected displayValue(value: string | number | null): string {
    if (value === null || value === '') {
      return '-';
    }
    return String(value);
  }

  protected displayBoolean(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  private extractFileName(contentDisposition: string | null): string {
    if (!contentDisposition) return 'apns-csr.pem';
    const match = /filename="?([^";]+)"?/i.exec(contentDisposition);
    return match ? match[1] : 'apns-csr.pem';
  }

  private saveBlob(blob: Blob, fileName: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  trackCertById(index: number, cert: any): any {
    return cert && cert.id !== undefined ? cert.id : index;
  }
}
