import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	canCreateComplaintForOrderStatus,
	getComplaintReasonLabel,
	getComplaintResolutionLabel,
	getComplaintStatusMeta,
	getComplaintStepIndex,
	parseComplaintImages,
} from '../../src/utils/complaintUtils.ts';

describe('complaintUtils', () => {
	describe('parseComplaintImages', () => {
		it('handles native string[] returned by mysql2 JSON columns', () => {
			const input = ['https://res.cloudinary.com/demo/a.jpg', 'https://res.cloudinary.com/demo/b.png'];
			assert.deepEqual(parseComplaintImages(input), input);
		});

		it('handles JSON-encoded string arrays', () => {
			const input = JSON.stringify(['https://cdn.example.com/1.webp', 'https://cdn.example.com/2.jpg']);
			assert.deepEqual(parseComplaintImages(input), [
				'https://cdn.example.com/1.webp',
				'https://cdn.example.com/2.jpg',
			]);
		});

		it('filters empty values and non-string items safely', () => {
			const input = ['  https://cdn.example.com/1.jpg  ', '', null, 123, '   '];
			assert.deepEqual(parseComplaintImages(input), ['https://cdn.example.com/1.jpg']);
		});

		it('handles single URL string fallback and null/undefined/invalid JSON', () => {
			assert.deepEqual(parseComplaintImages('https://cdn.example.com/single.png'), [
				'https://cdn.example.com/single.png',
			]);
			assert.deepEqual(parseComplaintImages(null), []);
			assert.deepEqual(parseComplaintImages(undefined), []);
			assert.deepEqual(parseComplaintImages('not-json-not-url'), []);
		});
	});

	describe('status, reason, resolution, and step helpers', () => {
		it('maps complaint statuses to step indices accurately', () => {
			assert.equal(getComplaintStepIndex('PENDING'), 0);
			assert.equal(getComplaintStepIndex('PROCESSING'), 1);
			assert.equal(getComplaintStepIndex('RESOLVED'), 2);
			assert.equal(getComplaintStepIndex('REJECTED'), 2);
			assert.equal(getComplaintStepIndex(undefined), 0);
		});

		it('returns Vietnamese labels for reason, resolution, and status', () => {
			assert.equal(getComplaintReasonLabel('DAMAGED'), 'Sản phẩm bị hư hỏng / rách / móp méo');
			assert.equal(getComplaintReasonLabel('UNKNOWN'), 'Vấn đề khác');
			assert.equal(getComplaintResolutionLabel('REFUND'), 'Hoàn tiền toàn phần');
			assert.equal(getComplaintResolutionLabel(null), 'Chưa xác định');
			assert.equal(getComplaintStatusMeta('PROCESSING').badgeClass, 'processing');
			assert.equal(getComplaintStatusMeta('INVALID').badgeClass, 'pending');
		});

		it('allows complaint creation only for DELIVERED, COMPLETED, or SUCCESS orders', () => {
			assert.equal(canCreateComplaintForOrderStatus('DELIVERED'), true);
			assert.equal(canCreateComplaintForOrderStatus('COMPLETED'), true);
			assert.equal(canCreateComplaintForOrderStatus('SUCCESS'), true);
			assert.equal(canCreateComplaintForOrderStatus('PENDING'), false);
			assert.equal(canCreateComplaintForOrderStatus('SHIPPING'), false);
			assert.equal(canCreateComplaintForOrderStatus('CANCELLED'), false);
		});
	});
});
