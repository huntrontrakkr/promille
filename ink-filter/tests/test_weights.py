"""Optional independent graph inspection. Install the 'verify' extra to run it."""

import unittest

import numpy as np

from promille_ink import _model

try:
    import onnx
    from onnx import numpy_helper as arrays
except ImportError:
    onnx = None


@unittest.skipUnless(onnx, "Install the verify extra to inspect the ONNX graphs")
class GraphTests(unittest.TestCase):
    def test_only_quantized_parameters(self):
        for name in ("original", "textura"):
            info, content = _model._load(name)
            m = onnx.load_model_from_string(content)
            onnx.checker.check_model(m, full_check=True)
            self.assertFalse(m.graph.sparse_initializer)
            self.assertFalse(m.functions)
            self.assertFalse(m.training_info)
            self.assertFalse(any(t.external_data for t in m.graph.initializer))
            tensors = {t.name: arrays.to_array(t) for t in m.graph.initializer}
            decode = {}
            scales = set()
            for node in m.graph.node:
                self.assertFalse(any(a.type in (onnx.AttributeProto.TENSOR, onnx.AttributeProto.GRAPH)
                                     for a in node.attribute))
                if node.op_type == "DequantizeLinear":
                    q, s, zero = node.input
                    self.assertEqual(tensors[q].dtype, np.int8)
                    self.assertEqual(tensors[s].dtype, np.float32)
                    self.assertEqual(tensors[zero].dtype, np.int8)
                    self.assertFalse(tensors[zero].any())
                    self.assertTrue(np.isfinite(tensors[s]).all() and (tensors[s] > 0).all())
                    if tensors[q].ndim == 1:
                        self.assertEqual(tensors[s].shape, ())
                    scales.add(s)
                    decode[node.output[0]] = tensors[q].size
            self.assertEqual(len(decode), 62)
            self.assertEqual(sum(decode.values()), info["parameters"])
            self.assertEqual(info["parameters"], 374913)
            floating = {k for k, v in tensors.items() if v.dtype.kind == "f"}
            self.assertEqual(floating - scales, {"one_1", "scales_136"})
            self.assertEqual(float(tensors["one_1"]), 1)
            np.testing.assert_array_equal(tensors["scales_136"], [1, 1, 2, 2])
            for node in m.graph.node:
                if node.op_type == "Conv":
                    self.assertEqual(len(node.input), 3)
                    self.assertTrue(set(node.input[1:]) <= set(decode))
                if node.op_type == "MatMul":
                    self.assertIn(node.input[1], decode)


if __name__ == "__main__":
    unittest.main()
